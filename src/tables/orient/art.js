// Illustration : l'affiche d'une compagnie, d'un seul tenant. En haut, une nuit d'hiver à l'ouest qui devient, vers l'est, un couchant
// sur les coupoles ; la voie traverse. En bas, la carte de la ligne, gravée à l'ancienne : l'Europe, ses mers, ses six villes, et la
// fenêtre en horloge de gare ; un convoi porte les missions. Autour, une marqueterie bleu nuit à filets de laiton.
import { AXIS, LEFT, RIGHT, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CHAUDIERE, LINE, NEIGE, PLAQUE, ROSE, TUNNEL, VALISES } from './plan.js';
import { CITY, INSERTS, WAGONS, city } from './look.js';

export const FONT = '"Bodoni 72", Didot, "Bodoni MT", Georgia, serif';
const INK = '#0c1524', CREAM = '#f3e7c8', GOLD = '#d9a648', PALE = '#f2d693', NIGHT = '#13244a', BLUE = '#1c3a70', DEEP = '#0b1730', RED = '#a62b1f', LAND = '#ecdcb2', SEA = '#4e8f98', SNOW = '#eef4fb';
/** Contours très simplifiés, en degrés [longitude, latitude]. */
const EUROPE = [[-12, 60], [-12, 43.6], [-9, 43.4], [-1.6, 43.4], [-1.2, 46], [-4.6, 48], [-1.6, 48.7], [0.2, 49.7], [1.6, 50.9], [4.2, 52.3], [7, 53.6], [8.6, 54.4], [9.6, 54.2], [11, 54.1], [14.2, 54], [18.6, 54.7], [21, 56], [24, 58], [44, 60], [44, 47], [38, 47.1], [35, 45.8], [33.6, 44.5], [32.4, 46], [30.6, 46.3], [28.7, 44], [27.8, 42.6], [28.2, 41.5], [29.1, 41.2], [31.4, 41.2], [35, 42], [38, 41], [44, 41.4], [44, 36.4], [36, 36.6], [32.4, 36.1], [30.4, 36.8], [27.6, 36.8], [26.4, 38.6], [26.4, 40], [28.9, 40.6], [27, 40.8], [25.8, 40.7], [23.8, 40.1], [22.8, 40.5], [23, 39.2], [24, 38], [22.6, 36.5], [21.4, 37.4], [21, 38.8], [19.4, 40.6], [19.4, 42], [16.4, 43.5], [14, 45.1], [13.4, 45.7], [12.3, 45.2], [12.5, 44], [14.2, 42.4], [16, 41.8], [18.4, 40.1], [16.8, 40.4], [16.8, 38.8], [15.8, 38], [15.9, 39.8], [14.2, 40.8], [12.2, 41.8], [10.4, 43.2], [8.8, 44.4], [7, 43.6], [4.6, 43.4], [3.1, 43], [3.2, 41.8], [0.4, 40.4], [-0.4, 38.6], [-2, 36.8], [-5.4, 36.1], [-9, 37], [-12, 37], [-12, 30], [-14, 30], [-14, 60]];
const ISLES = [[[8.5, 42.9], [9.5, 42.9], [9.4, 41.5], [8.7, 41.5]], [[8.3, 41.1], [9.7, 41], [9.6, 39.2], [8.5, 39]], [[12.5, 38], [15.6, 38.2], [15.1, 36.7], [12.8, 37.6]], [[23.6, 35.6], [26.2, 35.3], [24.6, 34.9]], [[-5, 50.1], [1.2, 51.2], [0.2, 53], [-2, 55.6], [-5, 55], [-3, 53.4], [-5.2, 51.8]]];
const near = (x, y, r = 0.0585) => Math.hypot(x - ROSE.x, y - ROSE.y) < r;

/** La fenêtre : une horloge de gare, ses heures romaines, sa rose des vents au moyeu. */
export function rosette(d) {
  const [x, y] = [ROSE.x, ROSE.y], at = (a, r) => [x + r * Math.cos(a), y + r * Math.sin(a)];
  d.rings(x, y, [[0.0595, INK], [0.0585, GOLD], [0.0562, DEEP], [0.0541, GOLD], [0.0531, INK], [0.0523, '#f8efd8']]);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.2832; d.path([at(a, 0.0512), at(a, i % 5 ? 0.0496 : 0.0478)]).stroke(INK, i % 5 ? 0.0006 : 0.0016); }
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = Math.PI / 2 - (i / 12) * 6.2832; d.text(s, ...at(a, 0.0405), 0.0088, INK, { turn: a - Math.PI / 2, edge: 0 }); });
  d.disc(x, y, 0.0322).stroke(RED, 0.0008); d.disc(x, y, 0.0305).stroke(INK, 0.0005);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832 + Math.PI / 2, r = i % 4 === 0 ? 0.029 : i % 2 === 0 ? 0.022 : 0.0165, w = 0.17; for (const s of [-1, 1]) d.path([[x, y], at(a + s * w * 1.15, r * 0.36), at(a, r)], true).fill(s > 0 ? (i % 4 ? BLUE : RED) : PALE).stroke(INK, 0.0004); }
  d.rings(x, y, [[0.0112, INK], [0.0102, GOLD], [0.0086, DEEP]]); d.star(x, y, 0.0068, 8).fill(PALE);
}
const fir = (d, x, y, s, snow = true, c = '#17384a') => { for (let i = 0; i < 3; i++) { const w = s * (0.52 - i * 0.12), b = y + s * (0.1 + i * 0.28); d.path([[x - w, b], [x, b + s * 0.46], [x + w, b]], true).fill(c).stroke(INK, 0.0008); if (snow) d.path([[x - w * 0.55, b + s * 0.2], [x, b + s * 0.46], [x + w * 0.35, b + s * 0.3], [x + w * 0.05, b + s * 0.24]], true).fill(SNOW); } };
/** Un sommet, sa face au soleil, ses plaques de neige. */
const peak = (d, x, y, w, h, tone, light) => {
  const J = [0, 0.17, 0.33, 0.52, 0.68, 0.84, 1], jag = (s) => J.map((t, i) => [x + s * w * t + (i % 2 ? 0.05 : -0.03) * w * s * (i && i < 6 ? 1 : 0), y + h * (1 - t)]);
  const [l, r] = [jag(-1), jag(1)];
  d.path([...l.slice().reverse(), ...r.slice(1)], true).fill(tone).stroke(INK, 0.0017);
  d.path([[x, y + h], ...r.slice(1), [x + w * 0.22, y], [x + w * 0.1, y + h * 0.42], [x + w * 0.18, y + h * 0.66]], true).fill(light);
  d.path([[x, y + h], l[1], l[2], [x - w * 0.22, y + h * 0.55], [x - w * 0.16, y + h * 0.66], [x - w * 0.05, y + h * 0.48], [x + w * 0.06, y + h * 0.63], [x + w * 0.16, y + h * 0.52], r[2], r[1]], true).fill(SNOW).stroke(INK, 0.0008);
};
const minaret = (d, x, y, h, c) => { const w = 0.0042; d.path([[x - w, y], [x - w * 0.8, y + h * 0.74], [x + w * 0.8, y + h * 0.74], [x + w, y]], true).fill(c).stroke(INK, 0.0009); d.path([[x - w * 0.9, y + h * 0.74], [x, y + h], [x + w * 0.9, y + h * 0.74]], true).fill('#3f6f78').stroke(INK, 0.0009); for (const v of [0.42, 0.64]) d.path([[x - w * 1.5, y + h * v], [x + w * 1.5, y + h * v]]).stroke(INK, 0.0034).stroke(PALE, 0.002); };
const dome = (d, x, y, r, c, body) => { d.path([[x - r * 1.12, y], [x + r * 1.12, y], [x + r * 1.12, y + r * 0.5], [x - r * 1.12, y + r * 0.5]], true).fill(body).stroke(INK, 0.001); const { g } = d; g.beginPath(); g.ellipse(x, y + r * 0.5, r, r * 0.86, 0, 0, Math.PI); g.closePath(); d.fill(c).stroke(INK, 0.0012); g.beginPath(); g.ellipse(x - r * 0.3, y + r * 0.56, r * 0.42, r * 0.66, 0, 0.35, Math.PI * 0.95); d.stroke('rgba(255,240,205,.55)', 0.0016); d.path([[x, y + r * 1.34], [x, y + r * 1.72]]).stroke(INK, 0.0016); d.disc(x, y + r * 1.7, 0.0018).fill(PALE); for (let i = -2; i <= 2; i++) { d.oval(x + i * r * 0.4, y + r * 0.24, r * 0.09, r * 0.15).fill('#ffd98c').stroke(INK, 0.0005); } };
const wood = (d, c) => { for (let j = 0; j < 46; j++) for (let i = 0; i < 22; i++) { const x = 0.014 + i * 0.028 + (j % 2) * 0.014, y = 0.014 + j * 0.0275; d.star(x, y, 0.0052, 4, Math.PI / 2, 0.3).fill(c); } };
export const plastics = () => plasticsArt({ colors: ['#13244a', '#1c3a70'], ink: INK, edge: GOLD, n: 36, motif: (d) => wood(d, 'rgba(232,188,96,.4)') });

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: DEEP, font: FONT, seed: 23 }), { g } = d;
  const across = (stops, x0, x1, y0, y1) => { const s = g.createLinearGradient(x0, 0, x1, 0); for (const [t, k] of stops) s.addColorStop(t, k); g.fillStyle = s; g.fillRect(x0 - 0.02, y0, x1 - x0 + 0.04, y1 - y0); };
  // ── Le ciel : la nuit à gauche, le couchant à droite.
  across([[0, '#16264f'], [0.34, '#2c4a80'], [0.58, '#7d6c9a'], [0.76, '#e08a63'], [1, '#f6c274']], 0, 0.6, 0.6, 1.24);
  for (let i = 0; i < 130; i++) { const x = 0.36 * d.rnd() ** 1.2, y = 0.8 + 0.43 * d.rnd(); d.star(x, y, 0.0016 + 0.0016 * d.rnd(), 4, 0, 0.3).fill(`rgba(255,246,214,${0.9 - x * 1.9})`); }
  const sun = [0.462, 1.035]; for (const [r, c] of [[0.2, 'rgba(255,206,120,.2)'], [0.145, 'rgba(255,214,130,.28)'], [0.102, 'rgba(255,224,150,.45)'], [0.071, '#ffe9ae']]) d.disc(...sun, r).fill(c); d.disc(...sun, 0.071).stroke('#d9683c', 0.0016);
  for (let i = 0; i < 7; i++) d.path([[sun[0] - 0.066 + i * 0.002, sun[1] - 0.052 + i * 0.0135], [sun[0] + 0.066 - i * 0.004, sun[1] - 0.052 + i * 0.0135]]).stroke('rgba(226,120,70,.35)', 0.0022);
  for (const [x, y, w, c] of [[0.44, 1.115, 0.07, '#fbd9a0'], [0.375, 1.09, 0.05, '#e8a98c'], [0.51, 1.075, 0.04, '#f8cf96'], [0.35, 1.155, 0.045, '#c99aa6']]) for (const [dx, dy, k] of [[0, 0, 1], [0.014, 0.0085, 0.6], [-0.018, -0.008, 0.55]]) d.path([[x + dx - w * k, y + dy], [x + dx + w * k, y + dy]]).stroke(INK, 0.0088).stroke(c, 0.0068);

  // ── Les Alpes à l'ouest, les coupoles à l'est, puis les collines.
  peak(d, 0.035, 0.86, 0.12, 0.25, '#4a6596', '#7b93bd'); peak(d, 0.235, 0.86, 0.115, 0.24, '#3f5a8c', '#6f88b4'); peak(d, 0.14, 0.84, 0.12, 0.2, '#587bab', '#93aed0'); peak(d, 0.3, 0.84, 0.075, 0.13, '#6d6d9c', '#a596b4');
  const far = 0.905; g.fillStyle = '#f0a86a'; g.fillRect(0.345, 0.84, 0.26, 0.02);
  for (const [x, h] of [[0.392, 0.1], [0.5, 0.118], [0.4145, 0.085], [0.478, 0.092], [0.536, 0.08]]) minaret(d, x, far - 0.03, h, '#f3dcae');
  dome(d, 0.4465, far - 0.03, 0.034, '#5f8f94', '#f1d8a6'); dome(d, 0.4075, far - 0.034, 0.0165, '#6c9a9c', '#e7c792'); dome(d, 0.486, far - 0.034, 0.0165, '#6c9a9c', '#e7c792'); dome(d, 0.525, far - 0.036, 0.021, '#547f8a', '#eccf9c');
  for (let i = 0; i < 26; i++) { const x = 0.352 + i * 0.0088, h = 0.009 + 0.008 * d.rnd(); d.path([[x, 0.866], [x, 0.866 + h], [x + 0.0086, 0.866 + h], [x + 0.0086, 0.866]], true).fill(['#c97b52', '#e0a06a', '#a85f50', '#f0c890'][i % 4]).stroke(INK, 0.0006); if (i % 2) d.path([[x + 0.003, 0.868 + h * 0.4], [x + 0.0056, 0.868 + h * 0.4]]).stroke('#ffe6a8', 0.0018); }
  // La Corne d'Or : eau de cuivre, caïques.
  across([[0, '#5a7da0'], [0.35, '#c98463'], [1, '#e9a25e']], 0.32, 0.6, 0.745, 0.868);
  for (let i = 0; i < 26; i++) { const y = 0.752 + i * 0.0044, w = 0.012 + 0.03 * d.rnd(), x = 0.36 + 0.19 * d.rnd(); d.path([[x - w, y], [x + w, y]]).stroke(i % 3 ? 'rgba(255,226,160,.6)' : 'rgba(80,60,90,.35)', 0.0015); }
  for (const [x, y, s] of [[0.404, 0.852, 1], [0.475, 0.858, 0.8]]) { d.curve([[x - 0.013 * s, y + 0.003 * s], [x, y - 0.0025 * s], [x + 0.013 * s, y + 0.004 * s]]).stroke(INK, 0.0036).stroke('#6b2f26', 0.002); d.path([[x, y], [x + 0.001, y + 0.015 * s], [x - 0.0085 * s, y + 0.003]], true).fill(CREAM).stroke(INK, 0.0008); }
  // Les champs de neige qui descendent vers la voie.
  d.curve([[-0.02, 0.86], [0.06, 0.875], [0.13, 0.85], [0.2, 0.866], [0.27, 0.845], [0.33, 0.8], [0.372, 0.752], [0.38, 0.62], [-0.02, 0.62]], true).fill(SNOW).stroke(INK, 0.0018);
  d.curve([[-0.02, 0.81], [0.07, 0.822], [0.16, 0.8], [0.25, 0.806], [0.31, 0.778], [0.35, 0.74], [0.35, 0.62], [-0.02, 0.62]], true).fill('#d3e0f0');
  for (const [x, y, s] of [[0.265, 0.812, 0.035], [0.2405, 0.822, 0.026], [0.3, 0.8, 0.026], [0.088, 0.82, 0.032], [0.045, 0.835, 0.026], [0.316, 0.784, 0.018]]) fir(d, x, y, s);

  // ── La voie : ballast, traverses, talus.
  across([[0, 'rgba(219,176,122,0)'], [0.45, 'rgba(219,176,122,.95)'], [1, '#dbb07a']], 0.27, 0.6, 0.62, 0.748);
  const bed = [[0.045, 0.79], [0.0475, 0.745], [0.066, 0.7125], [0.105, LINE], [0.28, LINE], [0.455, LINE], [0.494, 0.7125], [0.5125, 0.745], [0.515, 0.79]];
  for (const [w, c] of [[0.05, INK], [0.0476, '#8c7a63'], [0.041, '#5f5247']]) d.curve(bed).stroke(c, w);
  for (let i = 0; i < 2600; i++) { const x = 0.08 + d.rnd() * 0.4, y = LINE + (d.rnd() - 0.5) * 0.041; d.disc(x, y, 0.0006 + 0.0008 * d.rnd()).fill(['rgba(200,184,160,.55)', 'rgba(30,24,22,.5)', 'rgba(140,122,104,.6)'][i % 3]); }

  // ── La marqueterie bleu nuit et le cadre de la carte.
  g.fillStyle = NIGHT; g.fillRect(-0.01, -0.01, 0.63, 0.6455); wood(d, 'rgba(217,166,72,.13)');
  g.fillStyle = NIGHT; g.fillRect(-0.01, 0.6, 0.63, 0.047); for (const [y, w, c] of [[0.6475, 0.0062, INK], [0.6475, 0.0044, GOLD], [0.6415, 0.0011, PALE]]) d.path([[-0.01, y], [0.62, y]]).stroke(c, w);
  const frame = (k) => { const o = []; for (const s of [1, -1]) { const side = [[0.0, 0.232], [0.07, 0.236], [0.112, 0.262], [0.131, 0.3], [0.171, 0.35], [0.1795, 0.42], [0.1795, 0.545], [0.166, 0.5745], [0.13, 0.5815], [0.0, 0.5815]].map(([u, y]) => [X(s * Math.max(0, u + (u ? k : 0))), y + (y > 0.5 ? k : y < 0.3 ? -k : 0)]); o.push(...(s > 0 ? side : side.reverse().slice(1, -1))); } return o; };
  d.curve(frame(0.0125), true).fill(INK); d.curve(frame(0.0112), true).fill('#5a2f18'); d.curve(frame(0.0085), true).stroke(GOLD, 0.0017); d.curve(frame(0.0036), true).stroke(GOLD, 0.0026);
  // ── La carte.
  g.save(); d.curve(frame(0), true); const s = g.createRadialGradient(AXIS, 0.42, 0.05, AXIS, 0.42, 0.27); s.addColorStop(0, '#6fb0b0'); s.addColorStop(1, '#2d6a7c'); g.fillStyle = s; g.fill(); g.clip();
  for (let i = 0; i < 34; i++) d.path(Array.from({ length: 60 }, (_, j) => [0.09 + j * 0.0066, 0.236 + i * 0.0104 + 0.0009 * Math.sin(j * 0.9 + i * 2)])).stroke('rgba(230,250,240,.2)', 0.0008);
  const ring = (list) => list.map(([a, b]) => city(a, b));
  const coast = (list) => { d.curve(ring(list), true).stroke('rgba(12,40,60,.28)', 0.0085).stroke('rgba(12,40,60,.3)', 0.0052); d.curve(ring(list), true).fill(LAND).stroke(INK, 0.0015); };
  coast(EUROPE); ISLES.forEach(coast);
  coast([[-14, 35.9], [-6, 35.8], [-2, 35.1], [3, 36.9], [10, 37.2], [11, 34], [15, 32.4], [20, 31], [22, 32.8], [30, 31.4], [35, 31.6], [36, 36], [44, 36], [44, 20], [-14, 20]]);
  // Méridiens, parallèles, reliefs, fleuves, forêts.
  for (let lon = -10; lon <= 40; lon += 5) d.path([city(lon, 30), city(lon, 60)]).stroke('rgba(90,60,30,.22)', 0.0006);
  for (let lat = 30; lat <= 60; lat += 5) d.path([city(-14, lat), city(44, lat)]).stroke('rgba(90,60,30,.22)', 0.0006);
  const hill = (lon, lat, k = 1) => { const [x, y] = city(lon, lat); if (near(x, y, 0.064)) return; d.path([[x - 0.0056 * k, y], [x, y + 0.0078 * k], [x + 0.0056 * k, y]], true).fill('#c9a878').stroke('#6b4a2c', 0.0008); d.path([[x, y + 0.0078 * k], [x + 0.0056 * k, y], [x + 0.0008 * k, y]], true).fill('#a37f54'); d.path([[x - 0.0018 * k, y + 0.005 * k], [x, y + 0.0078 * k], [x + 0.0018 * k, y + 0.005 * k]], true).fill('#fff'); };
  for (const [a, b, k] of [[-0.4, 42.7, 1], [1.4, 42.5, 0.9], [2.8, 45.2, 0.9], [6.2, 45, 1.1], [7.6, 46.2, 1.3], [9.4, 46.6, 1.2], [11.2, 47, 1], [13.2, 47.2, 0.9], [23.6, 47.6, 1], [25, 46.6, 1.1], [24, 45.4, 1.1], [22, 45.4, 0.8], [20, 49.2, 1], [18.4, 49, 0.8], [23, 42.4, 1], [25, 42.7, 0.9], [21, 40, 1], [33, 39.6, 1], [31, 38, 0.9], [-3, 42.8, 0.9], [-4, 40.4, 0.9]]) hill(a, b, k);
  const river = (list, w = 0.0016) => d.curve(ring(list)).stroke('#3f8796', w);
  river([[8.4, 47.9], [10.5, 48.4], [12.6, 48.9], [14.4, 48.2], [16.8, 48.1], [18.8, 47.7], [19, 46], [20.3, 44.9], [22.6, 44.5], [25, 43.7], [27.6, 44.2], [28.4, 45.2], [29.6, 45.2]], 0.0024); river([[8.6, 47.4], [7.7, 48.6], [8.2, 50], [6.4, 51.5], [4.4, 51.9]]); river([[4.6, 47.4], [2.6, 48.7], [0.4, 49.5]]); river([[4.2, 45.6], [2.6, 47.6], [-0.6, 47.4], [-2, 47.2]]);
  for (const [t, lon, lat, h, turn] of [['FRANCE', -0.2, 46.2, 0.0062, 0.05], ['ALLEMAGNE', 9.8, 51.2, 0.0058, 0], ['AUTRICHE-HONGRIE', 21.4, 50.6, 0.0052, -0.05], ['RUSSIE', 31, 50.4, 0.007, 0], ['TURQUIE', 33.4, 38.4, 0.006, 0]]) d.text(t, ...city(lon, lat), h, '#7a4b26', { edge: 0, turn, spacing: 0.0015 });
  d.text('MER NOIRE', ...city(34, 43.3), 0.0056, '#eaf6ee', { edge: 0, spacing: 0.0008 });
  // La ligne, d'une ville à l'autre.
  const line = CITY.map(([, lon, lat]) => city(lon, lat));
  for (const [w, c] of [[0.0058, INK], [0.0044, GOLD], [0.0016, RED]]) d.curve(line).stroke(c, w);
  g.restore();
  d.curve(frame(0), true).stroke(INK, 0.0014);
  rosette(d);
  for (const [name, lon, lat, dx, dy, size = 0.0066] of CITY) { const [x, y] = city(lon, lat); d.rings(x, y, [[0.0098, INK], [0.0088, CREAM]]); d.text(name, x + dx, y + dy, size, '#fff6de', { spacing: 0.0002, edge: 22, ink: DEEP }); }

  // ── Le convoi des missions, sur une courbe, sous l'horloge.
  const trail = Array.from({ length: 40 }, (_, i) => { const u = -0.128 + (0.256 * i) / 39; return [X(u), WAGONS.y(u) - 0.0118]; });
  d.path(trail).stroke(INK, 0.0038).stroke(PALE, 0.0018);
  WAGONS.names.forEach((s, i) => {
    const [x, y] = WAGONS.at(i), a = WAGONS.turn(i);
    g.save(); g.translate(x, y); g.rotate(a);
    for (const u of [-0.0098, 0.0098]) d.disc(u, -0.0102, 0.0036).fill(INK).disc(u, -0.0102, 0.0021).fill(GOLD);
    g.beginPath(); g.roundRect(-0.0172, -0.0088, 0.0344, 0.0212, 0.0022); d.fill(i % 2 ? '#6d1f1a' : BLUE).stroke(INK, 0.0014); g.beginPath(); g.roundRect(-0.0156, -0.0073, 0.0312, 0.0182, 0.0014); d.stroke(GOLD, 0.0007);
    d.path([[-0.0186, 0.0128], [0.0186, 0.0128]]).stroke(INK, 0.0038).stroke(PALE, 0.0022);
    d.text(s, 0, 0.0172, 0.0046, CREAM, { edge: 20, spacing: 0.0001 });
    g.restore();
  });

  // ── Ornements des flancs : coup de fouet et pavots de laiton.
  for (const m of [(x) => x, mirror]) {
    for (const [w, c] of [[0.0046, INK], [0.0026, GOLD]]) { d.curve([[m(0.016), 0.07], [m(0.058), 0.15], [m(0.03), 0.23], [m(0.046), 0.3]]).stroke(c, w); d.curve([[m(0.04), 0.115], [m(0.084), 0.13], [m(0.11), 0.17], [m(0.096), 0.196], [m(0.082), 0.182]]).stroke(c, w * 0.8); d.curve([[m(0.036), 0.42], [m(0.052), 0.46], [m(0.048), 0.545], [m(0.074), 0.6], [m(0.1), 0.612], [m(0.106), 0.598], [m(0.094), 0.594]]).stroke(c, w * 0.8); }
    for (const [x, y, r] of [[0.082, 0.182, 0.006], [0.094, 0.594, 0.0052], [0.036, 0.42, 0.005]]) d.rings(m(x), y, [[r + 0.0014, INK], [r, GOLD], [r * 0.55, RED]]);
  }

  // ── Couloirs, trous, bouées, cadran de la chaudière, légendes.
  d.bottom();
  d.lane([[PLAQUE.x, 0.76], [PLAQUE.x, 0.9]], 0.05, '#33404f');
  d.rings(PLAQUE.x, PLAQUE.y, [[0.0352, INK], [0.034, GOLD], [0.0322, '#2a2f38']]);
  d.hole(NEIGE.x, NEIGE.y, NEIGE.r, '#cfdcec');
  d.lane([[0.3185, 0.79], [0.3245, 0.868], [0.332, 0.905]], 0.03, '#6d1f1a'); d.chevrons(0.3205, 0.835, 0.885, 3, PALE, 0.0078);
  for (const b of BUMPERS) d.bumper(b, 0.0235, RED);
  gauge(d, CHAUDIERE.x, CHAUDIERE.y, 0.0255);
  for (let i = 0; i < 3; i++) { const q = (t) => [VALISES.a[0] + (VALISES.b[0] - VALISES.a[0]) * t, VALISES.a[1] + (VALISES.b[1] - VALISES.a[1]) * t]; d.slot(q((i + 0.03) / 3), q((i + 0.95) / 3)); }
  const lab = (t, dx = 0, dy = -0.0212, h = 0.0056) => [t, dx, dy, h];
  d.inserts(INSERTS, {
    'fleche-viaduc': lab('VIADUC'), 'fleche-plaque': lab('PLAQUE'), 'fleche-wagon': lab('WAGON'), 'fleche-gare': lab('GARE'), 'fleche-foyer': lab('FOYER'), 'fleche-valises': lab('VALISES'),
    'fleche-telegraphe': lab('TÉLÉGRAPHE', -0.0005, 0.0142, 0.0042), 'fleche-horloge': lab('HORLOGE', 0, 0.0142, 0.0042),
    'billet-2': ['BILLETS', 0, -0.0116, 0.0048], 'neige-2': ['AVALANCHE', 0, -0.0116, 0.0044], 'feu-2': ['FEUX', 0, -0.0112, 0.0044],
    cap: ['MISSION', 0, -0.0142, 0.0048], extra: ['BILLE EN PLUS', 0, -0.0142, 0.0048], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  void LEFT; void RIGHT; void TUNNEL;
  return d.grain(16000).canvas;
}
/** Le manomètre : cadran d'émail, zone rouge. L'aiguille est mobile. */
export function gauge(d, x, y, r) {
  d.rings(x, y, [[r, INK], [r * 0.965, GOLD], [r * 0.86, INK], [r * 0.835, '#f7efdc']]);
  const at = (t, q) => { const a = Math.PI * (1.25 - 1.5 * t); return [x + q * r * Math.cos(a), y + q * r * Math.sin(a)]; };
  d.path(Array.from({ length: 14 }, (_, i) => at(0.76 + (0.24 * i) / 13, 0.7))).stroke(RED, r * 0.13);
  for (let i = 0; i <= 20; i++) d.path([at(i / 20, 0.78), at(i / 20, i % 5 ? 0.7 : 0.6)]).stroke(INK, i % 5 ? 0.0005 : 0.0012);
  for (let i = 0; i <= 4; i++) d.text(String(i * 3), ...at(i / 4, 0.46), 0.0054, INK, { edge: 0 });
  d.text('PRESSION', x, y - r * 0.56, 0.0036, RED, { edge: 0, spacing: 0.0002 });
}
