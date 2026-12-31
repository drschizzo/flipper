// Illustration : une affiche de la Riviera, d'un seul tenant. En haut la roulette est le soleil : ses rayons couvrent le ciel, la baie,
// le cap et ses voiles ; une balustrade ferme la terrasse ; en bas le tapis vert, son tableau de mises, un éventail de cartes ouvert
// autour de la fenêtre, des jetons et le râteau du croupier ; de part et d'autre, l'iris et la moquette grenat des salons.
import { AXIS, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, ORDER, RAMPS, ROSE, SAFE, SHOE, WHEEL, color } from './plan.js';
import { C, FAN, INSERTS, fanAt } from './look.js';
import { SUITS, inkOf, suit } from './suits.js';

export const FONT = '"Bodoni 72", Didot, "Bodoni MT", Georgia, serif';
const INK = '#14201c', CREAM = '#f6ebcf', GOLD = '#dba545', PALE = '#f4d794', RED = '#a3161e', WINE = '#5b0e18', FELT = '#125339', DEEP = '#0b3324', TEAL = '#2f8c93', SEA = '#1d6a7d', NIGHT = '#143f58', PEACH = '#f3b47a', CORAL = '#e07a55';
const whip = (d, m) => {
  // Coup de fouet : une tige d'iris qui monte du bas, trois fois reprise.
  for (const [w, c] of [[0.0048, INK], [0.0026, GOLD]]) {
    d.curve([[m(0.012), 0.06], [m(0.052), 0.16], [m(0.02), 0.28], [m(0.05), 0.39], [m(0.088), 0.44], [m(0.08), 0.5], [m(0.045), 0.505], [m(0.04), 0.47], [m(0.064), 0.462]]).stroke(c, w);
    d.curve([[m(0.03), 0.335], [m(0.09), 0.35], [m(0.132), 0.42], [m(0.12), 0.5], [m(0.14), 0.555], [m(0.186), 0.562], [m(0.19), 0.53], [m(0.166), 0.524]]).stroke(c, w * 0.8);
  }
};
function iris(d, x, y, s, turn) {
  const { g } = d;
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s);
  const petal = (pts, c) => d.curve(pts, true).fill(c).stroke(INK, 0.045);
  for (const e of [-1, 1]) petal([[0, 0], [e * 0.45, 0.15], [e * 0.95, -0.1], [e * 0.98, -0.55], [e * 0.6, -0.62], [e * 0.3, -0.25]], '#6b4a8c');
  petal([[0, 0.05], [0.3, -0.3], [0.24, -0.85], [0, -1.02], [-0.24, -0.85], [-0.3, -0.3]], '#7f5aa2');
  petal([[0, 0.05], [-0.5, 0.4], [-0.42, 0.98], [-0.05, 1.1], [0.05, 0.5]], '#8d6bb0'); petal([[0, 0.05], [0.5, 0.4], [0.42, 0.98], [0.05, 1.1], [-0.05, 0.5]], '#9d7dbe');
  d.curve([[0, -0.05], [0.05, -0.45], [0, -0.75]]).stroke(PALE, 0.09); for (const e of [-1, 1]) d.curve([[e * 0.2, 0], [e * 0.55, -0.05], [e * 0.78, -0.32]]).stroke(PALE, 0.07);
  g.restore();
}
/** Jeton vu de dessus. */
function chip(d, x, y, r, c, turn = 0) {
  const { g } = d;
  d.disc(x + r * 0.12, y - r * 0.16, r * 1.02).fill('rgba(0,20,10,.4)');
  d.disc(x, y, r).fill(c).stroke(INK, r * 0.07);
  for (let i = 0; i < 6; i++) { const a = turn + (i / 6) * 6.2832; g.beginPath(); g.arc(x, y, r * 0.88, a - 0.2, a + 0.2); g.lineWidth = r * 0.2; g.strokeStyle = CREAM; g.lineCap = 'butt'; g.stroke(); }
  d.disc(x, y, r * 0.66).fill(CREAM).stroke(GOLD, r * 0.08); d.disc(x, y, r * 0.5).fill(c);
  g.fillStyle = CREAM; suit(g, SUITS[Math.floor(Math.abs(turn * 10)) % 4], x, y, r * 0.3, -1);
}
/** La fenêtre : la roulette vue de dessus, le cylindre et ses treize numéros, l'as de carreau au moyeu. */
export function rosette(d) {
  const [x, y] = [ROSE.x, ROSE.y], { g } = d, n = ORDER.length, at = (a, r) => [x + r * Math.cos(a), y + r * Math.sin(a)];
  d.rings(x, y, [[0.0585, INK], [0.0575, GOLD], [0.0558, '#3c140a'], [0.0535, GOLD], [0.0527, INK]]);
  ORDER.forEach((q, i) => {
    const a = Math.PI / 2 - (i / n) * 6.2832, h = Math.PI / n, c = { zero: '#1f7a4d', rouge: RED, noir: '#15120f' }[color(q)];
    g.beginPath(); g.arc(x, y, 0.052, a - h, a + h); g.arc(x, y, 0.0255, a + h, a - h, true); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = PALE; g.lineWidth = 0.0009; g.stroke();
    d.text(String(q), ...at(a, 0.0445), 0.0085, CREAM, { turn: a - Math.PI / 2, edge: 0 });
    d.oval(...at(a, 0.0335), 0.0042, 0.0046, a - Math.PI / 2).fill('rgba(0,0,0,.35)').stroke(PALE, 0.0005);
  });
  d.rings(x, y, [[0.0262, GOLD], [0.0248, '#5c1f10'], [0.0205, GOLD], [0.0195, '#3c140a']]);
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; d.path([at(a - 0.16, 0.007), at(a, 0.0238), at(a + 0.16, 0.007)], true).fill(GOLD).stroke(INK, 0.0005); d.disc(...at(a, 0.0232), 0.0018).fill(PALE).stroke(INK, 0.0004); }
  d.rings(x, y, [[0.0105, GOLD], [0.0092, INK]]); g.fillStyle = PALE; suit(g, 'carreau', x, y, 0.0072, -1);
}
const damask = (d, c) => { for (let j = 0; j < 46; j++) for (let i = 0; i < 22; i++) { d.g.fillStyle = c; suit(d.g, SUITS[(i + 2 * j) % 4], 0.012 + i * 0.029 + (j % 2) * 0.0145, 0.012 + j * 0.0268, 0.0052, -1); } };
export const plastics = () => plasticsArt({ colors: ['#0f4a33', '#14583d'], ink: INK, edge: GOLD, n: 36, motif: (d) => damask(d, 'rgba(228,180,86,.4)') });

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: WINE, font: FONT, seed: 19 }), { g } = d, S = [WHEEL.x, WHEEL.y];
  // ── Le ciel et ses rayons.
  d.sky([[0, '#f7d9a2'], [0.52, '#f7d9a2'], [0.72, '#f2b884'], [0.86, '#d98a72'], [1, '#6d5b86']]);
  d.rays(...S, 26, 0.8, ['rgba(255,240,200,.62)'], 0.05);
  for (const [r, c] of [[0.3, 'rgba(224,122,85,.28)'], [0.235, 'rgba(243,180,122,.55)'], [0.175, 'rgba(250,214,140,.75)'], [0.128, '#fbe7ae']]) d.disc(...S, r).fill(c);
  d.disc(...S, 0.128).stroke(CORAL, 0.0022); d.disc(...S, 0.175).stroke('rgba(200,90,60,.5)', 0.0012);
  // Nuages plats, à la japonaise, du côté de l'arche.
  for (const [x, y, w] of [[0.42, 1.115, 0.085], [0.5, 1.055, 0.06], [0.3, 1.165, 0.075], [0.09, 1.1, 0.06], [0.47, 1.0, 0.045]]) for (const [dx, dy, k, c] of [[0, 0, 1, '#fff3d6'], [0.012, -0.0095, 0.72, '#f8cfa6'], [-0.014, 0.0088, 0.55, '#fff9ea']]) d.path([[x + dx - w * k, y + dy], [x + dx + w * k, y + dy]]).stroke(INK, 0.0106).path([[x + dx - w * k, y + dy], [x + dx + w * k, y + dy]]).stroke(c, 0.0084);
  // Mouettes.
  for (const [x, y, s] of [[0.35, 1.06, 0.011], [0.38, 1.082, 0.008], [0.325, 1.088, 0.007]]) d.curve([[x - s, y + s * 0.35], [x - s * 0.45, y + s * 0.55], [x, y], [x + s * 0.45, y + s * 0.55], [x + s, y + s * 0.35]]).stroke(INK, 0.0014);

  // ── La baie : bandes de mer, éclats de soleil, le cap et son village, les voiles.
  const far = 0.905;
  g.save(); g.beginPath(); g.rect(-0.01, 0.6, 0.63, far - 0.6); g.clip();
  const sea = g.createLinearGradient(0, 0.6, 0, far); for (const [t, c] of [[0, NIGHT], [0.35, SEA], [0.75, TEAL], [1, '#8cc4b4']]) sea.addColorStop(t, c); g.fillStyle = sea; g.fillRect(-0.01, 0.6, 0.63, 0.32);
  for (let i = 0; i < 34; i++) { const y = 0.612 + i * 0.0087, amp = 0.0032 * (1 - i / 44), p = i * 1.9; d.path(Array.from({ length: 80 }, (_, j) => [j * 0.0078, y + amp * Math.sin(j * (0.55 + i * 0.012) + p)])).stroke(i % 3 ? 'rgba(190,232,220,.32)' : 'rgba(10,40,60,.35)', 0.0013); }
  for (let i = 0; i < 40; i++) { const y = far - 0.004 - i * 0.0068, w = 0.012 + 0.05 * Math.abs(Math.sin(i * 2.7)) * (0.4 + i / 50); d.path([[S[0] - w + 0.012 * Math.sin(i * 5), y], [S[0] + w * 0.8 + 0.012 * Math.sin(i * 5), y]]).stroke(i % 2 ? 'rgba(255,226,150,.8)' : 'rgba(243,160,100,.75)', 0.0026); }
  g.restore();
  // Le cap, à droite : trois plans découpés, un village ocre, une chapelle, des pins parasols.
  d.curve([[0.62, 0.99], [0.56, 0.985], [0.52, 0.955], [0.485, 0.945], [0.452, 0.92], [0.4, 0.905], [0.62, 0.9]], true).fill('#8d6f94').stroke(INK, 0.0016);
  d.curve([[0.62, 0.955], [0.565, 0.945], [0.53, 0.92], [0.49, 0.905], [0.455, 0.88], [0.43, 0.873], [0.62, 0.868]], true).fill('#4e7a72').stroke(INK, 0.0018);
  for (const [x, y, w, h, c] of [[0.505, 0.893, 0.013, 0.015, '#f1c98c'], [0.518, 0.897, 0.012, 0.02, '#e79a6a'], [0.53, 0.9, 0.014, 0.016, '#f7e2b6'], [0.544, 0.905, 0.011, 0.024, '#efb77d'], [0.493, 0.888, 0.01, 0.012, '#f7e2b6']]) { d.path([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true).fill(c).stroke(INK, 0.0011); d.path([[x - 0.001, y + h], [x + w + 0.001, y + h], [x + w / 2, y + h + 0.006]], true).fill('#b5482f').stroke(INK, 0.0009); for (const u of [0.3, 0.7]) d.path([[x + w * u, y + h * 0.4], [x + w * u, y + h * 0.72]]).stroke('#4a2c2a', 0.0016); }
  const sail = (x, y, s, c) => { d.path([[x, y], [x, y + 2.6 * s], [x + 1.35 * s, y + 0.3 * s]], true).fill(c).stroke(INK, 0.0011); d.path([[x - 0.12 * s, y + 0.2 * s], [x - 0.12 * s, y + 2.1 * s], [x - 0.85 * s, y + 0.3 * s]], true).fill('#f3c79a').stroke(INK, 0.001); d.curve([[x - 1.1 * s, y], [x, y - 0.32 * s], [x + 1.5 * s, y + 0.06 * s], [x, y - 0.02 * s]], true).fill('#6a2412').stroke(INK, 0.001); for (let i = 1; i < 4; i++) d.path([[x - s + 0.2 * i * s, y - (0.3 + 0.24 * i) * s], [x + 1.2 * s - 0.2 * i * s, y - (0.3 + 0.24 * i) * s]]).stroke('rgba(255,244,220,.7)', 0.0012); };
  sail(0.372, 0.862, 0.013, '#fff6e2'); sail(0.437, 0.828, 0.017, '#fff6e2'); sail(0.343, 0.9, 0.0075, '#ffe9c4'); sail(0.505, 0.79, 0.013, '#ffe9c4');

  // ── La terrasse : balustrade en perspective, vases, bougainvillées.
  const rail = 0.6405;
  g.fillStyle = '#e8d6b0'; g.fillRect(-0.01, 0.55, 0.63, rail - 0.55);
  for (let i = 0; i < 46; i++) { const x = 0.004 + i * 0.0134, y = rail - 0.024; d.curve([[x - 0.0022, y - 0.011], [x - 0.0043, y - 0.002], [x - 0.0018, y + 0.006], [x - 0.0032, y + 0.0125], [x + 0.0032, y + 0.0125], [x + 0.0018, y + 0.006], [x + 0.0043, y - 0.002], [x + 0.0022, y - 0.011]], true).fill('#fdf4de').stroke('#6d5a44', 0.0009); }
  for (const [y, h] of [[rail - 0.0098, 0.0105], [rail - 0.0405, 0.0068]]) { g.fillStyle = '#fbf1d8'; g.fillRect(-0.01, y, 0.63, h); g.fillStyle = 'rgba(140,110,80,.5)'; g.fillRect(-0.01, y, 0.63, 0.0016); d.path([[-0.01, y], [0.62, y]]).stroke(INK, 0.0011); d.path([[-0.01, y + h], [0.62, y + h]]).stroke(INK, 0.0014); }
  for (const [x, y, n] of [[0.02, 0.632, 30], [0.545, 0.632, 34], [0.4, 0.632, 20]]) for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 0.026 * Math.sqrt(i / n); d.star(x + 1.5 * r * Math.cos(a), y + r * Math.sin(a) * 0.8, 0.0058, 5, a, 0.6).fill(i % 4 ? ['#c43a72', '#d95a8a', '#a82a62'][i % 3] : '#4d7a3c').stroke(INK, 0.0005); }

  // ── La moquette grenat, puis le grand tapis vert dans son bord d'acajou.
  g.fillStyle = WINE; g.fillRect(-0.01, -0.01, 0.63, 0.6045);
  for (let j = 0; j < 23; j++) for (let i = 0; i < 22; i++) { const x = 0.008 + i * 0.0285 + (j % 2) * 0.01425, y = 0.01 + j * 0.0263; d.disc(x, y, 0.0085).stroke('rgba(214,120,90,.34)', 0.0011); g.fillStyle = 'rgba(230,150,100,.36)'; suit(g, SUITS[(i + j) % 4], x, y, 0.0045, -1); }
  whip(d, (x) => x); whip(d, mirror);
  for (const [m, s] of [[(x) => x, 1], [mirror, -1]]) { iris(d, m(0.0635), 0.4755, 0.0165, s * 0.5); iris(d, m(0.1735), 0.541, 0.0155, -s * 0.35); iris(d, m(0.0385), 0.196, 0.014, -s * 0.3); }
  const bed = (k) => { const o = []; for (const s of [1, -1]) { const side = [[0.066, 0.0], [0.108, 0.1], [0.121, 0.2], [0.128, 0.265], [0.1655, 0.35], [0.1735, 0.43], [0.149, 0.52], [0.092, 0.578], [0.0, 0.5945]].map(([u, y]) => [X(s * (u + k)), y + (y > 0.55 ? k : 0)]); o.push(...(s > 0 ? side : side.reverse().slice(1))); } return o; };
  d.curve(bed(0.014), true).fill(INK); d.curve(bed(0.0125), true).fill('#5a2010'); d.curve(bed(0.0085), true).stroke('#a35a2a', 0.0018); d.curve(bed(0.0045), true).stroke(GOLD, 0.0014);
  g.save(); d.curve(bed(0), true); const felt = g.createRadialGradient(AXIS, 0.4, 0.03, AXIS, 0.38, 0.36); felt.addColorStop(0, '#1f7a52'); felt.addColorStop(0.55, FELT); felt.addColorStop(1, DEEP); g.fillStyle = felt; g.fill(); g.clip();
  for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? 'rgba(190,240,200,.05)' : 'rgba(0,20,10,.09)'; g.fillRect(X(-0.19) + d.rnd() * 0.38, d.rnd() * 0.6, 0.0004, 0.002 * d.rnd()); }
  // Le tableau de mises : douze numéros sur trois rangs, bordés des chances simples.
  const q = (u, v) => [AXIS + u * (0.0665 + 0.013 * v), 0.2325 + 0.084 * v], cell = (u0, u1, v0, v1) => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], U = 0.7, du = (2 * U) / 4;
  for (let n = 1; n <= 12; n++) { const c = (n - 1) % 4, r = Math.floor((n - 1) / 4), m = q(-U + (c + 0.5) * du, 1 - (r + 0.5) / 3); d.path(cell(-U + c * du, -U + (c + 1) * du, 1 - (r + 1) / 3, 1 - r / 3), true).stroke(PALE, 0.0013); d.oval(...m, 0.0102, 0.0108).fill(color(n) === 'rouge' ? RED : '#15120f').stroke(PALE, 0.0007); d.text(String(n), ...m, 0.0118, CREAM, { edge: 0 }); }
  for (const [s, a, b] of [[-1, 'rouge', 'PAIR'], [1, 'noir', 'IMPAIR']]) { const u0 = s * U, u1 = s * 1.13, lo = Math.min(u0, u1), hi = Math.max(u0, u1); d.path(cell(lo, hi, 0.5, 1), true).stroke(PALE, 0.0013); d.path(cell(lo, hi, 0, 0.5), true).stroke(PALE, 0.0013); g.fillStyle = a === 'rouge' ? RED : '#15120f'; suit(g, 'carreau', ...q((u0 + u1) / 2, 0.75), 0.0145, -1); d.stroke(PALE, 0.0009); d.text(b, ...q((u0 + u1) / 2, 0.25), 0.0072, CREAM, { turn: s * -1.5708, edge: 0, spacing: 0.0003 }); }
  g.restore();

  // ── L'éventail : six cartes, une par salon, ouvertes autour de la fenêtre.
  const names = ['SYSTÈME', 'SALON', 'RALLYE', 'BANDITS', 'TRICHEUR', 'GRAND JEU'], face = ['9', '10', 'V', 'D', 'R', 'A'];
  for (let i = 0; i < 6; i++) {
    const a = fanAt(i), w = 0.0255, r0 = 0.044, r1 = 0.1445, kind = SUITS[i % 2 ? 1 : 0], ink = inkOf(kind);
    g.save(); g.translate(...C); g.rotate(a - Math.PI / 2);
    d.path([[-w + 0.003, r0 - 0.003], [w + 0.004, r0 - 0.003], [w + 0.004, r1 - 0.003], [-w + 0.003, r1 - 0.003]], true).fill('rgba(0,20,10,.35)');
    g.beginPath(); g.roundRect(-w, r0, 2 * w, r1 - r0, 0.0042); g.fillStyle = CREAM; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.0013; g.stroke();
    g.beginPath(); g.roundRect(-w + 0.0034, r0, 2 * w - 0.0068, r1 - r0 - 0.0034, 0.0026); g.strokeStyle = GOLD; g.lineWidth = 0.0008; g.stroke();
    d.text(face[i], -w + 0.0092, r1 - 0.0118, face[i].length > 1 ? 0.0098 : 0.0115, ink, { edge: 0 }); g.fillStyle = ink; suit(g, kind, w - 0.0092, r1 - 0.0118, 0.0056, -1);
    d.text(names[i], 0, 0.1167, names[i].length > 7 ? 0.0052 : 0.0062, ink, { edge: 0, spacing: 0.0002 });
    d.disc(0, FAN.r, 0.0128).fill(ink === '#15130f' ? '#2a2622' : ink).disc(0, FAN.r, 0.0128).stroke(GOLD, 0.0011);
    g.restore();
  }
  rosette(d);

  // Jetons semés sur le drap et le râteau du croupier, posé en travers.
  const [p, e] = [[X(0.158), 0.262], [X(0.028), 0.548]];
  for (const [w, c] of [[0.0068, 'rgba(0,20,10,.35)'], [0.0052, INK], [0.0036, '#b4702f'], [0.0011, '#e8b878']]) d.path([[X(0.152), 0.448], [X(0.104), 0.558]]).stroke(c, w);
  void p; void e;
  for (const [x, y, r, c, t] of [[X(-0.146), 0.4, 0.0115, RED, 0.3], [X(-0.1535), 0.417, 0.0115, '#1c2c58', 0.9], [X(0.1395), 0.376, 0.0115, '#1c2c58', 0.1], [X(0.151), 0.394, 0.0115, RED, 0.7], [X(-0.111), 0.5435, 0.0105, '#1c2c58', 0.5], [X(-0.128), 0.5315, 0.0105, RED, 0.15], [X(0.128), 0.4985, 0.0095, '#7a4a86', 0.4]]) chip(d, x, y, r, c, t);

  // ── Couloirs, trous, bouées, voyants.
  d.bottom();
  d.lane([[0.033, 0.664], [0.0305, 0.76], [0.0305, 0.9]], 0.032, WINE); d.chevrons(0.0315, 0.675, 0.735, 3, PALE); d.chevrons(0.0305, 0.77, 0.87, 5, PALE);
  d.lane([[SHOE.x, 0.672], [SHOE.x, 0.775]], 0.036, FELT); d.chevrons(SHOE.x, 0.7455, 0.765, 2, PALE, 0.0075);
  for (const b of BUMPERS) d.bumper(b, 0.0235, RED);
  d.hole(SHOE.x, SHOE.y, SHOE.r, DEEP); d.hole(SAFE.x, SAFE.y, SAFE.r, '#26201a');
  for (let i = 0; i < 2; i++) d.slot([0.1245 + i * 0.0395, 0.6925], [0.157 + i * 0.0395, 0.6925]);
  // Le ruban du titre, d'un flanc à l'autre du tapis.
  d.banner('FAITES VOS JEUX', 0.3365, 0.0775, 0.0112, -1.6, { fill: RED, edge: PALE, size: 0.0098, spacing: 0.0011 });
  const dark = (n, s, dx = 0, dy = -0.0185, h = 0.0044) => { const l = INSERTS.find((z) => z.name === n); d.text(s, l.x + dx, l.y + dy, h, CREAM, { spacing: 0.0003 }); };
  void dark;
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['PROMENOIR', 0, -0.0225, 0.0054], 'fleche-corniche': ['CORNICHE', 0, -0.0225, 0.0054], 'fleche-couleur': ['COULEUR', 0, -0.0225, 0.0054], 'fleche-sabot': ['SABOT', 0, -0.0225, 0.0054], 'fleche-escalier': ['ESCALIER', 0, -0.0225, 0.0054], 'fleche-coffre': ['COFFRE', 0, -0.0225, 0.0054], 'fleche-jetons': ['JETONS', 0, -0.0225, 0.0054],
    'mise-3': ['PAIR', 0.0015, 0.013, 0.0048], 'mise-4': ['IMPAIR', -0.0015, 0.013, 0.0048], 'garde-1': ['BILLE', 0, -0.0128, 0.0048], 'double-1': ['MARTINGALE', -0.0305, 0.0035, 0.0052],
    cap: ['MISSION', 0, -0.0142, 0.0048], extra: ['BILLE EN PLUS', 0, -0.0142, 0.0048], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain(16000).canvas;
}
void RAMPS; void PEACH;
