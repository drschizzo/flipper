// Illustration : une paroi de tombe. Le stuc quadrillé de rouge par le dessinateur, le pectoral ailé autour du disque, Isis et Nephthys,
// deux dieux aux portes, un fourré de papyrus en bas ; en haut le plafond de nuit, ses étoiles d'or, et Nout qui s'arque d'un horizon à l'autre.
import { ARCH, AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { DISQUE, JARS, PATH, PIT, SLABS } from './plan.js';
import { C, INSERTS } from './look.js';
import { BLANC, BLEU, CLAIR, NOIR, NUIT, OCRE, OR, ROUGE, STUC, VERT, cartouche, figure, glyph, khekher, ladder, text } from './paint.js';

export const FONT = '"Copperplate", "Copperplate Gothic Light", "Optima", "Gill Sans", Georgia, serif';
const TAU = Math.PI * 2;
/** Étoile de plafond : cinq branches fines, comme un petit personnage. */
const star = (d, x, y, r, c = '#e9bb52') => { d.star(x, y, r, 5, Math.PI / 2, 0.34).fill(c); d.disc(x, y, r * 0.17).fill(ROUGE); };
/** Le disque du soleil : scarabée dans son cercle. Sur le plateau et sur la fenêtre. */
export function soleil(d) {
  const [x, y] = C, r = DISQUE.r + 0.0006;
  d.disc(x, y, r).fill('#8e2c1c'); d.glow(x, y, r, 'rgba(255,170,70,.75)', 'rgba(140,40,24,0)');
  d.rings(x, y, [[r * 0.97, OR], [r * 0.93, '#a83a22'], [r * 0.7, NOIR], [r * 0.68, OR], [r * 0.645, '#c4502c']]);
  for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; d.path([[x + r * 0.73 * Math.cos(a), y + r * 0.73 * Math.sin(a)], [x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a)]]).stroke(i % 2 ? OR : '#e8c77c', r * 0.035); }
  glyph(d, 'kheper', x, y - r * 0.02, r * 1.12);
  d.disc(x, y + r * 0.5, r * 0.1).fill('#ffdf9a').stroke(NOIR, r * 0.02);
}
export const plastics = () => plasticsArt({ colors: ['#e3cea0', '#a53e28'], ink: NOIR, edge: OR, n: 16, motif: (d) => { for (const m of [(x) => x, mirror]) { const x = m(X(-0.125)); d.rings(x, 0.262, [[0.03, NOIR], [0.0285, OR], [0.026, NUIT]]); for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; d.disc(x + 0.0232 * Math.cos(a), 0.262 + 0.0232 * Math.sin(a), 0.0011).fill(OR); } glyph(d, 'kheper', x, 0.262, 0.034); } for (const [m, f] of [[(x) => x, -1], [mirror, 1]]) for (const y of [0.41, 0.59]) glyph(d, 'oudjat', m(X(-0.262)), y, 0.013, { flip: f }); } });
const fan = (d, x, y, h, lean, c) => { // ombelle de papyrus
  d.curve([[x, 0], [x + lean * 0.4, y * 0.5], [x + lean, y]]).stroke(NOIR, 0.0036).stroke(VERT, 0.0024);
  const t = [x + lean, y]; d.path([t, ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * 0.84 - (i / 12) * Math.PI * 0.68; return [t[0] + h * Math.cos(a), t[1] + h * Math.sin(a)]; })], true).fill(c).stroke(NOIR, 0.001);
  for (let i = 1; i < 9; i++) { const a = Math.PI * 0.84 - (i / 9) * Math.PI * 0.68; d.path([[t[0] + h * 0.25 * Math.cos(a), t[1] + h * 0.25 * Math.sin(a)], [t[0] + h * 0.96 * Math.cos(a), t[1] + h * 0.96 * Math.sin(a)]]).stroke(BLANC, 0.0006); }
};
const lotus = (d, x, y, s) => { for (const [a, c] of [[-0.75, BLEU], [0.75, BLEU], [-0.38, CLAIR], [0.38, CLAIR], [0, BLANC]]) d.curve([[x, y], [x + s * 0.55 * Math.sin(a) - s * 0.1, y + s * 0.5], [x + s * Math.sin(a), y + s * Math.cos(a)], [x + s * 0.55 * Math.sin(a) + s * 0.1, y + s * 0.5]], true).fill(c).stroke(NOIR, 0.0008); };
export function art() {
  const d = new Draw({ ink: NOIR, cream: BLANC, line: OR, lane: NUIT, seed: 41, font: FONT }), { g } = d;
  d.sky([[0, '#c9a76a'], [0.2, '#dcc18c'], [0.45, STUC], [0.62, '#d6b87f'], [0.7, '#c29c60'], [1, '#8c6a3c']]);
  for (let i = 0; i < 420; i++) d.glow(d.rnd() * W, d.rnd() * 1.2, 0.01 + 0.04 * d.rnd(), d.rnd() > 0.5 ? 'rgba(255,240,205,.2)' : 'rgba(128,84,40,.13)', 'rgba(0,0,0,0)');
  // Quadrillage du dessinateur, au cordeau.
  for (let i = 0; i <= 34; i++) d.path([[i * 0.018, 0], [i * 0.018, 0.9]]).stroke('rgba(172,62,38,.22)', 0.0005);
  for (let i = 0; i <= 50; i++) d.path([[0, i * 0.018], [W, i * 0.018]]).stroke('rgba(172,62,38,.22)', 0.0005);

  // ── Le ciel de nuit : un dais bleu, semé d'étoiles, et Nout.
  g.save(); d.path([[0, 0.79], [X(-0.12), 0.83], [AXIS, 0.845], [X(0.12), 0.83], [W, 0.79], [W, 1.25], [0, 1.25]], true); g.clip();
  g.fillStyle = NUIT; g.fillRect(0, 0.78, W, 0.5); d.glow(AXIS, 0.98, 0.3, 'rgba(46,96,170,.9)', 'rgba(21,42,82,0)');
  for (let j = 0; j < 24; j++) for (let i = 0; i < 26; i++) star(d, 0.012 + i * 0.024 + (j % 2) * 0.012, 0.8 + j * 0.0185, 0.0062);
  // Nout : le corps suit l'arche ; les mains au couchant, les pieds au levant.
  const cx = ARCH.x, cy = 0.93, on = (a, r) => [cx + r * Math.cos(a), cy + r * 0.92 * Math.sin(a)], R = 0.236, body = (a0, a1, w0, w1, c) => { const n = 40, A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, w = w0 + (w1 - w0) * t + 0.0035 * Math.sin(Math.PI * t); A.push(on(a, R + w)); B.push(on(a, R - w)); } d.path([...A, ...B.reverse()], true).fill(c).stroke(NOIR, 0.0016); };
  body(-0.12, 1.02, 0.0075, 0.0165, OCRE); // jambes, au levant (droite)
  body(1.0, 2.2, 0.0185, 0.0195, BLEU); // la robe étoilée
  for (let i = 0; i < 17; i++) { const a = 1.05 + i * 0.07; star(d, ...on(a, R + (i % 2 ? 0.008 : -0.007)), 0.0058); }
  for (const a of [1.0, 2.2]) d.path([on(a, R - 0.0195), on(a, R + 0.0195)]).stroke(NOIR, 0.0058).stroke(OR, 0.0036);
  body(2.5, 3.32, 0.0095, 0.0058, OCRE); // bras, au couchant
  { const [hx, hy] = on(2.37, R - 0.012), q = (a, b) => [hx + a, hy + b]; d.path([on(2.2, R + 0.0185), on(2.48, R + 0.017), on(2.5, R - 0.009), on(2.2, R - 0.0185)], true).fill(OCRE).stroke(NOIR, 0.0014); d.curve([q(0.014, 0.018), q(-0.012, 0.017), q(-0.019, -0.002), q(-0.0105, -0.024), q(0.004, -0.027), q(0.0165, -0.012), q(0.022, 0.006)], true).fill(NOIR); d.curve([q(-0.014, 0.0055), q(-0.0185, -0.006), q(-0.016, -0.0135), q(-0.0195, -0.0175), q(-0.0125, -0.0225), q(-0.0025, -0.021), q(0.002, -0.008), q(-0.003, 0.004)], true).fill(OCRE).stroke(NOIR, 0.0011); d.oval(...q(-0.009, -0.0085), 0.0033, 0.0016, 1.1).fill(BLANC).stroke(NOIR, 0.0008); d.disc(...q(-0.0092, -0.0088), 0.0011).fill(NOIR); }
  { const [x, y] = on(3.35, R); for (let i = 0; i < 4; i++) d.path([[x - 0.004 + i * 0.0028, y + 0.003], [x - 0.0055 + i * 0.0036, y - 0.012]]).stroke(NOIR, 0.0034).stroke(OCRE, 0.0023); const [u, v] = on(-0.13, R); d.curve([[u - 0.0075, v + 0.004], [u - 0.0085, v - 0.008], [u - 0.026, v - 0.013], [u + 0.007, v - 0.013], [u + 0.0075, v + 0.004]], true).fill(OCRE).stroke(NOIR, 0.0013); }
  // La barque du soleil, qui glisse sous elle.
  { const bx = X(0.03), by = 1.012; d.curve([[bx - 0.075, by + 0.028], [bx - 0.056, by + 0.003], [bx, by - 0.0045], [bx + 0.056, by + 0.003], [bx + 0.075, by + 0.028], [bx + 0.0635, by + 0.014], [bx, by + 0.0075], [bx - 0.0635, by + 0.014]], true).fill(OR).stroke(NOIR, 0.0015); d.disc(bx, by + 0.034, 0.0165).fill(ROUGE).stroke(NOIR, 0.0014).disc(bx, by + 0.034, 0.013).fill('#d1583a'); glyph(d, 'kheper', bx, by + 0.034, 0.021); figure(d, bx - 0.038, by + 0.0045, 0.042, { dir: 1, head: 'faucon', hold: 'ouas' }); figure(d, bx + 0.041, by + 0.0045, 0.042, { dir: -1, head: 'dame', dress: VERT, skin: OCRE, hold: 'haut' }); }
  g.restore();
  // L'horizon : khékérou et damier sur le bord du ciel.
  { const pts = Array.from({ length: 41 }, (_, i) => { const x = (i * W) / 40, u = (x - AXIS) / 0.28; return [x, 0.846 - 0.055 * u * u]; }); d.path(pts).stroke(NOIR, 0.0145); d.path(pts.map(([x, y]) => [x, y + 0.0042])).stroke(OR, 0.0022); for (let i = 0; i < 40; i++) { const [a, b] = [pts[i], pts[i + 1]]; ladder(d, [a[0], a[1] - 0.0022], [b[0], b[1] - 0.0022], 0.0062, 2, i * 2); } }

  // ── Les dieux aux portes, dans leurs panneaux.
  // ── Le pectoral : ailes, puis le disque et ses rangs de pétales.
  for (const s of [-1, 1]) {
    d.disc(C[0], C[1], 0.09);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) {
      const t = i / 16, a = 0.44 - 0.98 * t, l0 = 0.06, len = [0.205, 0.172, 0.146, 0.122][r] * (1 - 0.17 * t ** 1.5) , o = [C[0] + s * l0 * Math.cos(a), C[1] + 0.012 + l0 * Math.sin(a) * 0.9], e = [C[0] + s * len * Math.cos(a), C[1] + 0.012 + len * Math.sin(a) * 0.62];
      const c = [[BLEU, CLAIR, BLEU], [VERT, '#7fb58e', VERT], [ROUGE, '#c96a48', ROUGE], [OR, BLANC, OR]][r][i % 3];
      d.path([o, e]).stroke(NOIR, 0.0108 - r * 0.0006).stroke(c, 0.0092 - r * 0.0006); d.disc(e[0], e[1], 0.0046 - r * 0.0003).fill(c);
      if (r === 0) d.path([o, e]).stroke('rgba(27,21,17,.55)', 0.0006);
    }
    d.curve([[C[0] + s * 0.05, C[1] + 0.046], [C[0] + s * 0.12, C[1] + 0.066], [C[0] + s * 0.192, C[1] + 0.072]]).stroke(NOIR, 0.0085).stroke(OR, 0.0062);
  }
  d.disc(C[0], C[1] - 0.0015, 0.1235).fill('rgba(27,18,10,.5)');
  d.rings(...C, [[0.1212, NOIR], [0.1198, OR], [0.1172, NOIR], [0.1162, NUIT], [0.0968, NOIR], [0.0957, OR], [0.0935, NOIR], [0.0925, STUC]]);
  for (let i = 0; i < 40; i++) { const a = ((i + 0.5) * TAU) / 40, p = (r, b) => [C[0] + r * Math.cos(a + b), C[1] + r * Math.sin(a + b)]; d.curve([p(0.0535, 0), p(0.066, 0.052), p(0.0815, 0.05), p(0.0915, 0), p(0.0815, -0.05), p(0.066, -0.052)], true).fill([BLEU, ROUGE, VERT, OCRE][i % 4]).stroke(NOIR, 0.0006); d.path([p(0.062, 0), p(0.086, 0)]).stroke(BLANC, 0.0007); }
  for (let i = 0; i < 72; i++) { const a = (i * TAU) / 72; d.disc(C[0] + 0.1007 * Math.cos(a), C[1] + 0.1007 * Math.sin(a), 0.0016).fill([OR, CLAIR][i % 2]); d.disc(C[0] + 0.1132 * Math.cos(a), C[1] + 0.1132 * Math.sin(a), 0.0016).fill([OR, ROUGE][i % 2]); }
  for (let i = 0; i < 6; i++) { const a = ((150 - i * 60) * Math.PI) / 180, x = C[0] + 0.0725 * Math.cos(a), y = C[1] + 0.0725 * Math.sin(a); d.rings(x, y, [[0.0158, NOIR], [0.0147, OR], [0.0133, NOIR]]); }
  d.rings(...C, [[0.0548, NOIR], [0.0536, OR], [0.0512, NOIR]]);
  soleil(d);

  // ── Le registre du chemin : la bande où passe le scarabée.
  { const y = PATH.y; d.path([[0.012, y], [W, y]]).stroke(NOIR, 0.031); d.path([[0.012, y], [W, y]]).stroke('#cfa765', 0.0275); for (const s of [-1, 1]) d.path([[0.012, y + s * 0.0125], [W, y + s * 0.0125]]).stroke(ROUGE, 0.0016); const row = ['roseau', 'eau', 'pain', 'caille', 'bouche', 'ankh', 'vipere', 'soleil', 'djed', 'jambe', 'plume', 'ouas', 'corbeille', 'ka', 'kheper', 'kha']; for (let i = 0; i < 30; i++) glyph(d, row[(i * 7) % row.length], 0.026 + i * 0.0178, y, 0.0142, { tone: 'rgba(92,48,24,.86)' }); }
  // Deux divinités de part et d'autre du départ des tirs.

  // ── En bas : Isis et Nephthys agenouillées, le fourré de papyrus, l'eau.
  for (let i = 0; i < 9; i++) { const y = 0.012 + i * 0.0095; for (let k = 0; k < 1; k++) { const p = []; for (let j = 0; j <= 110; j++) p.push([(j * W) / 110, y + (j % 2 ? 0.0022 : -0.0022)]); d.path(p).stroke(i % 2 ? BLEU : CLAIR, 0.0026); } }
  for (let i = 0; i < 25; i++) { const x = 0.01 + i * 0.0235, u = Math.abs(x - AXIS), y = 0.098 + 0.082 * Math.min(1, u / 0.24) + 0.018 * Math.sin(i * 2.4); fan(d, x, y, 0.0155 + 0.004 * Math.sin(i * 1.7), (x - AXIS) * 0.05, [VERT, '#5a9a62', '#2f7258'][i % 3]); }
  for (let i = 0; i < 12; i++) lotus(d, 0.03 + i * 0.047, 0.062 + 0.012 * (i % 2), 0.0165);

  d.bottom();
  // Couloirs des bords : colonnes de texte sur fond bleu, chevrons d'or.
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.65], [m(0.034), 0.93]], 0.036); d.chevrons(m(0.034), 0.775, 0.91, 4, OR, 0.007); }
  // Le puits : bouche noire, cartouche brisé.
  d.path([[X(0.1425), 0.7], [X(0.2185), 0.7], [X(0.2185), 0.766], [X(0.1465), 0.766]], true).fill('#6e4a28').stroke(NOIR, 0.0016);
  d.hole(PIT.x, PIT.y, PIT.r, '#1d3a2c');
  // Le gouffre sous le cercueil, et les cartouches qui l'encadrent.
  cartouche(d, X(-0.052), 0.742, 0.0225, 0.062); cartouche(d, X(-0.052), 0.672, 0.0225, 0.05, ['ka', 'eau']);
  for (const [x, y] of SLABS) { d.path([[x - 0.0245, y - 0.0245], [x + 0.0245, y - 0.0245], [x + 0.0245, y + 0.0245], [x - 0.0245, y + 0.0245]], true).fill(NOIR).stroke(OR, 0.0012); }
  JARS.forEach((b, i) => d.bumper(b, 0.0235, [ROUGE, BLEU, VERT][i]));
  // Au pied de l'horizon, entre l'escalier et la barque : l'orante, bras levés vers le ciel ; sa table d'offrandes.
  figure(d, X(0.0475), 0.678, 0.132, { dir: -1, head: 'dame', dress: BLANC, skin: OCRE, hold: 'haut', crown: 'plume' });
  text(d, ['roseau', 'eau', 'plume'], X(0.079), 0.79, 0.0155, 0, -0.0185);
  d.banner('LE TOMBEAU SCELLÉ', 0.2475, 0.0735, 0.0095, 2, { fill: '#1d4a86', edge: OR, size: 0.0076, spacing: 0.0006 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['TOUR'], 'fleche-sceau': ['SCEAU'], 'fleche-sarcophage': ['CERCUEIL'], 'fleche-escalier': ['ESCALIER'], 'fleche-barque': ['BARQUE'], 'fleche-puits': ['PUITS'], 'fleche-orbite-d': ['TOUR'], 'fleche-miroir': ['MIROIRS'],
    'couvercle-2': ['COUVERCLES', 0, 0.0212, 0.0044], 'dalle-1': ['DALLES', 0.0108, 0.0236, 0.0032], 'sable-3': ['SABLE', -0.0108, 0.0236, 0.0032], cap: ['CHAMBRE', -0.0238, 0.0085, 0.0032], extra: ['EN PLUS', 0.0238, 0.0085, 0.0032], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  // Craquelures et manques du stuc.
  for (let i = 0; i < 34; i++) { let x = d.rnd() * W, y = 0.12 + 0.7 * d.rnd(), a = d.rnd() * 7; const p = [[x, y]]; for (let j = 0; j < 9; j++) { a += (d.rnd() - 0.5) * 1.5; x += 0.0075 * Math.cos(a); y += 0.0075 * Math.sin(a); p.push([x, y]); } d.path(p).stroke('rgba(70,42,20,.34)', 0.0005); }
  void khekher;
  return d.grain(26000).canvas;
}
