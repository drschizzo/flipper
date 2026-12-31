// Illustration : une affiche de film noir, peinte en gris. La rue mouillée, des stores qui découpent la lumière, elle à gauche,
// lui à droite, la plaque d'égout entre les deux. Le seul rouge : une bouche, une braise, un numéro.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, BUREAU, DRUM, PLAQUE, SAFE } from './plan.js';
import { C, INSERTS } from './look.js';

const INK = '#050608', PAPER = '#eceef2', RED = '#c3131d', MID = '#6d727b';
export const FONT = '"Futura", "Avenir Next Condensed", "Century Gothic", sans-serif';
const grey = (v, a = 1) => `rgba(${v},${v + 1},${v + 4},${a})`;
const clip = (d, draw, inside) => { d.g.save(); draw(); d.g.clip(); inside(); d.g.restore(); };

export const plastics = () => plasticsArt({ colors: ['#0b0d12', '#151922'], ink: INK, edge: '#aeb9cc', n: 1, motif: (d) => {
  // Des stores sur les plaques, et le numéro du quai.
  for (let i = -8; i < 70; i++) { const y = i * 0.0135; d.path([[-0.01, y], [W, y + 0.12], [W, y + 0.1255], [-0.01, y + 0.0055]], true).fill('#8296ba'); }
  for (const m of [(x) => x, mirror]) {
    d.disc(m(X(-0.125)), 0.262, 0.021).fill(INK).stroke('#c9d2e4', 0.0016);
    d.text('13', m(X(-0.125)), 0.262, 0.017, '#ff0c14', { edge: 0, font: FONT });
  }
} });

/** Plaque d'égout, chambres du barillet autour : imprimée sur le plateau, et sur les quartiers de la fenêtre. */
export function manhole(d) {
  const [x, y] = C, R = PLAQUE.r;
  d.disc(x, y, R).fill('#23262c');
  d.g.save(); d.disc(x, y, R); d.g.clip();
  // Gaufrage : pavés de fonte en losange, usés au centre par les pas.
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const px = x + (i + (j % 2 ? 0.5 : 0)) * 0.0082, py = y + j * 0.0062, q = Math.hypot(px - x, py - y); if (q > R - 0.0085 || q < 0.0195) continue; const v = 120 + 70 * Math.cos((px - x) * 60 + (py - y) * 40); d.path([[px, py + 0.0024], [px + 0.0032, py], [px, py - 0.0024], [px - 0.0032, py]], true).fill(grey(Math.round(v))).stroke('#08090b', 0.0005); }
  d.glow(x - 0.02, y + 0.026, 0.05, 'rgba(255,255,255,.32)', 'rgba(255,255,255,0)');
  d.g.restore();
  for (const [r, c, w] of [[R - 0.0012, '#8d939d', 0.0016], [R - 0.0062, '#0a0b0e', 0.0014], [R - 0.0076, '#a7adb7', 0.0008], [0.0185, '#a7adb7', 0.0012]]) d.disc(x, y, r).stroke(c, w);
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26, q = R - 0.0037; d.disc(x + q * Math.cos(a), y + q * Math.sin(a), 0.0011).fill('#08090b'); }
  d.disc(x, y, 0.0175).fill('#101216');
  d.text('Nº13', x, y, 0.0092, PAPER, { edge: 0, font: FONT, spacing: 0.0003 });
}

/** Elle : le visage à demi dans l'ombre, la voilette, la bouche rouge. */
function lady(d, cx, cy, s) {
  const { g } = d; g.save(); g.translate(cx, cy); g.scale(s, s);
  // Chevelure : grandes ondulations sombres, mèches d'argent.
  d.curve([[-0.42, 0.55], [-0.66, 0.2], [-0.56, -0.2], [-0.74, -0.55], [-0.5, -0.95], [-0.1, -0.86], [0.2, -0.75], [0.52, -0.92], [0.6, -0.5], [0.46, -0.1], [0.56, 0.3], [0.35, 0.62]], true).fill('#0b0c0f');
  for (let i = 0; i < 9; i++) { const u = i / 8; d.curve([[-0.36 - 0.1 * u, 0.5], [-0.6 + 0.12 * u, 0.15], [-0.5 + 0.1 * u, -0.2], [-0.68 + 0.17 * u, -0.55], [-0.46 + 0.2 * u, -0.88]]).stroke(grey(60 + 110 * Math.abs(Math.sin(i * 1.4)) | 0, 0.85), 0.016); }
  // Épaules et col de fourrure.
  d.curve([[-0.95, -1.3], [-0.62, -0.92], [-0.22, -0.8], [0.12, -0.92], [0.62, -0.86], [0.95, -1.3]], true).fill('#15171b');
  d.path([[-0.16, -0.42], [0.2, -0.42], [0.26, -0.98], [-0.26, -0.98]], true).fill('#9fa4ad');
  d.path([[0.06, -0.42], [0.2, -0.42], [0.26, -0.98], [0, -0.98]], true).fill('#33363c');
  // Visage.
  const face = () => d.curve([[-0.36, 0.42], [-0.39, 0.1], [-0.33, -0.2], [-0.16, -0.47], [0.02, -0.57], [0.18, -0.46], [0.33, -0.18], [0.38, 0.12], [0.34, 0.42], [0, 0.56]], true);
  face().fill('#eef0f3');
  clip(d, face, () => {
    d.curve([[0.08, 0.7], [0.1, 0.3], [0.06, 0.12], [0.12, -0.03], [0.05, -0.18], [0.07, -0.34], [0.03, -0.7], [0.7, -0.7], [0.7, 0.7]], true).fill('#25282d');
    d.glow(-0.3, 0.1, 0.4, 'rgba(120,126,136,.35)', 'rgba(120,126,136,0)');
    d.curve([[0.24, -0.02], [0.34, -0.1], [0.3, -0.24], [0.16, -0.36]]).stroke('#4b5059', 0.018);
    // Ombre du chapeau sur le front.
    d.path([[-0.6, 0.7], [0.6, 0.7], [0.6, 0.28], [-0.6, 0.38]], true).fill('rgba(10,11,14,.88)');
  });
  // Yeux : l'un en pleine lumière, l'autre deviné.
  for (const [ex, lit] of [[-0.17, 1], [0.2, 0]]) {
    d.curve([[ex - 0.1, 0.125], [ex - 0.03, 0.178], [ex + 0.05, 0.172], [ex + 0.1, 0.12], [ex, 0.098]], true).fill(lit ? '#ffffff' : '#6a6f78');
    d.disc(ex + 0.012, 0.138, 0.038).fill('#0b0c0f'); d.disc(ex - 0.002, 0.152, 0.011).fill(lit ? '#fff' : '#c2c6cd');
    d.curve([[ex - 0.125, 0.125], [ex - 0.035, 0.19], [ex + 0.055, 0.183], [ex + 0.115, 0.12]]).stroke('#08090b', 0.026);
    d.curve([[ex - 0.13, 0.25], [ex - 0.02, 0.3], [ex + 0.12, 0.25]]).stroke(lit ? '#14161a' : '#0a0b0d', 0.024);
  }
  d.curve([[-0.03, 0.06], [-0.055, -0.08], [-0.03, -0.12], [0.03, -0.125]]).stroke('#8d929b', 0.014);
  // La bouche.
  d.curve([[-0.135, -0.27], [-0.05, -0.215], [0, -0.235], [0.05, -0.215], [0.135, -0.27], [0.06, -0.345], [0, -0.358], [-0.06, -0.345]], true).fill(RED);
  d.curve([[-0.13, -0.271], [-0.04, -0.283], [0, -0.276], [0.04, -0.283], [0.13, -0.271]]).stroke('#3c0408', 0.012);
  d.curve([[-0.06, -0.312], [-0.01, -0.322], [0.03, -0.316]]).stroke('rgba(255,190,190,.75)', 0.012);
  d.disc(-0.2, -0.2, 0.011).fill('#101114');
  // Chapeau à large bord, et sa voilette à mouches.
  d.curve([[-0.98, 0.3], [-0.5, 0.36], [0, 0.42], [0.5, 0.5], [0.92, 0.72], [0.5, 0.74], [0.1, 0.7], [-0.45, 0.58]], true).fill('#0a0b0e').stroke('#7d838d', 0.012);
  d.curve([[-0.42, 0.56], [-0.34, 0.92], [0.02, 1.04], [0.38, 0.98], [0.44, 0.7], [0.1, 0.66]], true).fill('#14161a').stroke('#555a63', 0.012);
  d.curve([[-0.41, 0.62], [-0.05, 0.71], [0.43, 0.77]]).stroke('#aab0ba', 0.05);
  clip(d, () => d.path([[-0.5, 0.42], [0.55, 0.5], [0.45, 0.02], [-0.42, 0.0]], true), () => { for (let i = -9; i < 11; i++) { d.path([[i * 0.075 - 0.3, -0.1], [i * 0.075 + 0.3, 0.6]]).stroke('rgba(10,11,14,.5)', 0.006); d.path([[i * 0.075 + 0.3, -0.1], [i * 0.075 - 0.3, 0.6]]).stroke('rgba(10,11,14,.5)', 0.006); } });
  // Boucle d'oreille : une perle.
  d.disc(-0.385, -0.08, 0.032).fill('#fff').stroke('#555a63', 0.01);
  g.restore();
}
/** Lui : un chapeau, un col relevé, une braise. */
function man(d, cx, cy, s) {
  const { g } = d; g.save(); g.translate(cx, cy); g.scale(s, s);
  // Halo de brume derrière la silhouette.
  d.glow(0.05, 0.15, 1.25, 'rgba(214,220,232,.62)', 'rgba(214,220,232,0)');
  d.curve([[-1.02, -1.3], [-0.86, -0.72], [-0.42, -0.5], [-0.34, -0.2], [0.3, -0.2], [0.42, -0.5], [0.86, -0.74], [1.02, -1.3]], true).fill('#08090b');
  // Revers du pardessus.
  d.path([[-0.4, -0.12], [-0.5, -0.5], [-0.1, -1.0], [-0.02, -0.62]], true).fill('#1d2025').stroke('#7f858f', 0.014);
  d.path([[0.36, -0.12], [0.5, -0.5], [0.12, -1.0], [0.02, -0.62]], true).fill('#101216').stroke('#3e434b', 0.014);
  d.path([[-0.1, -0.52], [0.1, -0.52], [0.05, -0.95], [-0.05, -0.95]], true).fill('#d5d8de');
  d.path([[-0.045, -0.55], [0.045, -0.55], [0.03, -0.98], [-0.03, -0.98]], true).fill('#08090b');
  // Visage : rien que le bord de la mâchoire.
  const face = () => d.curve([[-0.31, 0.3], [-0.32, 0.02], [-0.24, -0.26], [-0.08, -0.42], [0.08, -0.43], [0.22, -0.28], [0.3, 0.02], [0.3, 0.3]], true);
  face().fill('#0d0e11');
  clip(d, face, () => { d.curve([[-0.36, 0.4], [-0.27, 0.02], [-0.2, -0.22], [-0.04, -0.38], [-0.12, -0.55], [-0.6, -0.4], [-0.6, 0.3]], true).fill('#dfe2e8'); d.path([[-0.6, 0.5], [0.6, 0.5], [0.6, 0.12], [-0.6, 0.06]], true).fill('#08090b'); });
  // Chapeau mou.
  d.curve([[-0.78, 0.2], [-0.4, 0.13], [0, 0.11], [0.42, 0.17], [0.76, 0.3], [0.46, 0.36], [0, 0.34], [-0.46, 0.34]], true).fill('#0a0b0d').stroke('#aeb4be', 0.014);
  d.curve([[-0.4, 0.32], [-0.38, 0.72], [-0.2, 0.9], [0.02, 0.82], [0.2, 0.92], [0.38, 0.76], [0.42, 0.34]], true).fill('#15171b').stroke('#5a5f68', 0.012);
  d.path([[-0.4, 0.36], [0.42, 0.37], [0.41, 0.47], [-0.4, 0.46]], true).fill('#050608');
  // Cigarette et fumée.
  d.path([[0.06, -0.2], [0.33, -0.255]]).stroke('#f2f3f5', 0.03);
  d.glow(0.345, -0.258, 0.14, 'rgba(255,40,24,.85)', 'rgba(255,40,24,0)'); d.disc(0.345, -0.258, 0.026).fill('#ff3a26');
  for (let i = 0; i < 3; i++) d.curve([[0.35, -0.23], [0.44 + i * 0.03, 0.0], [0.34, 0.25], [0.52 + i * 0.05, 0.5], [0.42 + i * 0.04, 0.8], [0.62 + i * 0.05, 1.05]]).stroke(`rgba(236,238,244,${0.34 - i * 0.09})`, 0.02 + i * 0.022);
  g.restore();
}

export function art() {
  const d = new Draw({ ink: INK, cream: PAPER, line: '#8e949e', lane: '#17191e', seed: 47, font: FONT }), { g } = d;
  d.sky([[0, '#0a0b0e'], [0.1, '#0a0b0e'], [0.24, '#1a1c21'], [0.4, '#4a4e56'], [0.56, '#7b808a'], [0.7, '#5d626b'], [0.86, '#25282d'], [1, '#0b0c0f']]);
  // ── La rue : façades en fuite vers la brume, au fond.
  const vx = X(0.015), vy = 1.0;
  d.glow(vx, 0.98, 0.34, 'rgba(236,240,248,.95)', 'rgba(236,240,248,0)');
  d.disc(X(0.105), 1.085, 0.05).fill('#f4f6fa'); d.glow(X(0.105), 1.085, 0.13, 'rgba(244,246,250,.7)', 'rgba(244,246,250,0)');
  const to = (x, y, t) => [x + (vx - x) * t, y + (vy - y) * t];
  for (const s of [-1, 1]) {
    const x0 = AXIS + s * 0.36;
    for (let k = 0; k < 6; k++) {
      const t0 = 0.12 + k * 0.13, t1 = t0 + 0.125, top = 1.36 - 0.07 * ((k * 5) % 3), v = 16 + k * 17;
      d.path([to(x0, 0.5, t0), to(x0, top, t0), to(x0, top, t1), to(x0, 0.5, t1)], true).fill(`rgb(${v},${v + 1},${v + 5})`).stroke('#08090b', 0.0012);
      for (let r = 0; r < 9; r++) for (let q = 0; q < 3; q++) {
        const a = t0 + 0.014 + q * 0.036, b = a + 0.02, h0 = 0.6 + r * 0.075, h1 = h0 + 0.042;
        if (h1 > top - 0.02) continue;
        const on = ((k * 7 + r * 5 + q * 3) % 11) === 0;
        d.path([to(x0, h0, a), to(x0, h1, a), to(x0, h1, b), to(x0, h0, b)], true).fill(on ? '#c3c8d2' : grey(Math.max(4, v - 13)));
      }
    }
  }
  // Pavés mouillés, posés en éventail : chaque écaille, ses rangs de pierres ; la rue luit dans l'axe.
  { const R = 0.0585, step = R * 0.5, dr = R / 6.02;
    for (let j = 28; j >= -2; j--) for (let i = -6; i <= 6; i++) {
      const cx = vx + (i + (j % 2 ? 0.5 : 0)) * R * 2 * 0.985, cy = j * step;
      if (cx < -0.08 || cx > W + 0.08 || cy > 0.86) continue;
      const fade = Math.min(1, (0.93 - cy) / 0.12);
      d.disc(cx, cy, R).fill(`rgba(9,10,13,${0.95 * fade})`);
      for (let k = 0; k < 6; k++) {
        const r1 = R - k * dr - 0.0006, r0 = r1 - dr + 0.0012, n = Math.max(3, Math.round((Math.PI * r1) / 0.0118));
        for (let q = -1; q <= n; q++) {
          const a0 = ((q + 0.07) * Math.PI) / n, a1 = ((q + 0.93) * Math.PI) / n, am = (a0 + a1) / 2, rm = (r0 + r1) / 2, x = cx + rm * Math.cos(am), y = cy + rm * Math.sin(am);
          const near = Math.exp(-(((x - vx) / 0.105) ** 2)) * (0.35 + 0.65 * Math.min(1, Math.max(0, y - 0.1) / 0.6)), v = 36 + 32 * d.rnd() + 145 * near;
          const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
          d.path([pt(r0, a0), pt(r0, a1), pt(r1, a1), pt(r1, a0)], true).fill(grey(v | 0, 0.96 * fade));
          d.path([pt(r1 - dr * 0.2, a0 + 0.03), pt(r1 - dr * 0.2, a1 - 0.03)]).stroke(`rgba(255,255,255,${(0.07 + 0.5 * near * d.rnd()) * fade})`, 0.0011);
        }
      }
    }
  }
  // ── Les stores : de grandes lames de lumière en travers de l'image.
  g.save(); g.globalCompositeOperation = 'soft-light';
  for (let i = -6; i < 26; i++) { const y = 0.1 + i * 0.043; d.path([[-0.02, y], [W + 0.02, y + 0.19], [W + 0.02, y + 0.213], [-0.02, y + 0.023]], true).fill('rgba(255,255,255,.42)'); }
  g.globalCompositeOperation = 'multiply';
  for (let i = -6; i < 26; i++) { const y = 0.1 + i * 0.043; d.path([[-0.02, y + 0.024], [W + 0.02, y + 0.214], [W + 0.02, y + 0.23], [-0.02, y + 0.04]], true).fill('rgba(30,32,38,.72)'); }
  g.restore();
  // Faisceau du projecteur, du mât jusqu'à la plaque.
  g.save(); g.globalCompositeOperation = 'screen';
  { const s = g.createLinearGradient(X(0.25), 1.2, AXIS, 0.42); s.addColorStop(0, 'rgba(250,252,255,.55)'); s.addColorStop(1, 'rgba(250,252,255,.05)'); d.path([[X(0.245), 1.225], [X(0.262), 1.225], [X(0.1), 0.36], [X(-0.16), 0.42]], true).fill(s); }
  g.restore();
  lady(d, X(-0.163), 0.462, 0.079);
  man(d, X(0.168), 0.452, 0.083);
  // Longues ombres au bas, vers les batteurs.
  d.glow(AXIS, 0.17, 0.16, 'rgba(230,235,245,.2)', 'rgba(230,235,245,0)');
  // La pluie, fine, dans la lumière.
  for (let i = 0; i < 900; i++) { const x = d.rnd() * W, y = 0.12 + d.rnd() * 1.08, l = 0.006 + 0.016 * d.rnd(); d.path([[x, y], [x - l * 0.24, y - l]]).stroke(`rgba(240,244,252,${0.06 + 0.2 * d.rnd() ** 2})`, 0.00035 + 0.0003 * d.rnd()); }

  // ── Médaillon : la plaque, dans un barillet de revolver à six chambres.
  d.rings(...C, [[0.1005, INK], [0.0992, '#b9bfc9'], [0.0978, '#1c1f24']]);
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; d.disc(C[0] + 0.1035 * Math.cos(a), C[1] + 0.1035 * Math.sin(a), 0.0135).fill('#0d0e11').stroke('#8e949e', 0.0011); }
  clip(d, () => d.disc(...C, 0.0975), () => { for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.2832, v = 44 + 60 * Math.max(0, Math.cos(2 * a - 1)) ** 3; d.path([[...C], [C[0] + 0.1 * Math.cos(a), C[1] + 0.1 * Math.sin(a)], [C[0] + 0.1 * Math.cos(a + 0.075), C[1] + 0.1 * Math.sin(a + 0.075)]], true).fill(grey(v | 0)); } });
  for (let i = 0; i < 6; i++) { const a = Math.PI / 2 - (i * Math.PI) / 3; d.rings(C[0] + 0.0815 * Math.cos(a), C[1] + 0.0815 * Math.sin(a), [[0.0155, '#08090b'], [0.0148, '#a4aab4'], [0.0138, '#0c0d10']]); }
  d.disc(...C, PLAQUE.r + 0.0035).fill('#08090b').stroke('#9ba1ab', 0.0012);
  manhole(d);

  d.bottom();
  g.fillStyle = '#101114'; g.fillRect(0.551, 0, 0.06, 0.92); // couloir de lancement
  for (let i = 0; i < 12; i++) d.path([[0.5585, 0.12 + i * 0.066], [0.5745, 0.132 + i * 0.066], [0.5905, 0.12 + i * 0.066]]).stroke(i === 11 ? RED : '#4b4f57', 0.0024);
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034, '#0f1114'); d.chevrons(m(0.034), 0.68, 0.872, 5, '#dfe3ea'); }
  // Tapis de l'hôtel, seuil du coffre, parquet du bureau.
  { const D = DRUM; d.rings(D.x, D.y, [[D.r + 0.0065, INK], [D.r + 0.005, '#aeb4be'], [D.r + 0.0025, '#1a1c21']]); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; if (i % 2) d.path([[D.x, D.y], [D.x + D.r * Math.cos(a), D.y + D.r * Math.sin(a)], [D.x + D.r * Math.cos(a + 0.2618), D.y + D.r * Math.sin(a + 0.2618)]], true).fill('#50555e'); } d.rings(D.x, D.y, [[0.013, '#0d0e11'], [0.0115, '#c9ced7'], [0.01, '#0d0e11']]);
    d.path([[D.x - 0.027, 0.688], [D.x + 0.027, 0.688], [D.x + 0.022, 0.73], [D.x - 0.022, 0.73]], true).fill('#15171b').stroke('#aeb4be', 0.0012); }
  { const S = SAFE; d.path([[S.x - 0.031, 0.642], [S.x + 0.031, 0.642], [S.x + 0.031, 0.81], [S.x - 0.031, 0.81]], true).fill('#101115').stroke('#9ba1ab', 0.0014); for (let i = 0; i < 5; i++) d.path([[S.x - 0.03, 0.697 + i * 0.004], [S.x + 0.03, 0.697 + i * 0.004]]).stroke('#3a3e46', 0.0012); d.hole(S.x, S.y, S.r, '#26292f'); }
  { const B = BUREAU; d.path([[B.x - 0.031, 0.695], [B.x + 0.031, 0.695], [B.x + 0.031, B.back], [B.x - 0.031, B.back]], true).fill('#202329').stroke('#9ba1ab', 0.0012); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) d.path([[B.x - 0.03 + i * 0.01, 0.696 + j * 0.01], [B.x - 0.02 + i * 0.01, 0.696 + j * 0.01], [B.x - 0.02 + i * 0.01, 0.706 + j * 0.01], [B.x - 0.03 + i * 0.01, 0.706 + j * 0.01]], true).fill('#c3c8d0'); d.hole(B.x, B.y, B.r, '#26292f'); }
  // Halos sous les réverbères.
  for (const [x, y] of BUMPERS) { d.glow(x, y, 0.075, 'rgba(245,248,255,.75)', 'rgba(245,248,255,0)'); d.bumper([x, y], 0.0235, '#1a1c21'); }
  d.banner('QUAI NUMÉRO 13', 0.243, 0.088, 0.0108, 1.6, { fill: '#0c0d10', edge: '#d8dce3', size: 0.0108, spacing: 0.0012 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['RUELLE'], 'fleche-metro': ['MÉTRO'], 'fleche-tambour': ['HÔTEL'], 'fleche-passe': ['PASSAGE'], 'fleche-coffre': ['COFFRE'], 'fleche-echelle': ['ÉCHELLE'], 'fleche-bureau': ['BUREAU'], 'fleche-temoin': ['TÉMOIN'], 'fleche-orbite-d': ['RUELLE'],
    cap: ['AFFAIRE'], extra: ['BILLE EN PLUS'], relance: ['RELANCE', 0, -0.018, 0.0052], sonnerie: ['ALLÔ ?', 0, -0.0135], faisceau: ['×2', 0.0155, 0, 0.0062],
  });
  // Les chambres du barillet : un petit dessin suffit, le nom est à l'afficheur.
  ['I', 'II', 'III', 'IV', 'V', 'VI'].forEach((s, i) => { const q = INSERTS.find((o) => o.name === `mission-${i + 1}`); d.text(s, q.x, q.y, 0.0062, '#aab0ba', { edge: 0 }); });
  for (const [n, s] of [['sens-1', '‹'], ['sens-2', '›']]) { const q = INSERTS.find((o) => o.name === n); d.text(s, q.x, q.y, 0.012, PAPER, { edge: 8 }); }
  return d.grain(22000).canvas;
}
void H; void MID;
