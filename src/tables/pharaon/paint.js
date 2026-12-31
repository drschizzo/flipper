// La main du peintre de la tombe : hiéroglyphes, figures de profil, frises. Rien que des aplats cernés, comme sur le stuc.
export const NOIR = '#1b1511', STUC = '#e3cea0', BLANC = '#f4ead0', ROUGE = '#a53e28', OCRE = '#cf8f3e', BLEU = '#245a9c', CLAIR = '#5f9cc4', VERT = '#3b8a68', OR = '#dba640', NUIT = '#152a52';
const TAU = Math.PI * 2;
/** Signes, dans un carré de côté 1 centré en (0, 0), y vers le haut. Chaque sign reçoit { P: tracé, L: trait, O: ovale }. */
const SIGNS = {
  ankh: ({ L, C }) => { C([[0, 0.02], [0.2, 0.24], [0.13, 0.46], [0, 0.5], [-0.13, 0.46], [-0.2, 0.24], [0, 0.02]], 'v', 0.09, 'r'); L([[-0.26, 0], [0.26, 0]], 0.1, 'v'); L([[0, 0], [0, -0.5]], 0.1, 'v'); },
  djed: ({ P, L }) => { P([[-0.12, -0.5], [-0.07, 0], [-0.1, 0.5], [0.1, 0.5], [0.07, 0], [0.12, -0.5]], 'v'); for (let i = 0; i < 4; i++) L([[-0.24, 0.1 + i * 0.12], [0.24, 0.1 + i * 0.12]], 0.055, i % 2 ? 'r' : 'b'); L([[-0.2, -0.48], [0.2, -0.48]], 0.06, 'r'); },
  ouas: ({ L }) => { L([[-0.06, -0.5], [0.02, -0.4], [0.02, 0.36], [-0.04, 0.44], [-0.22, 0.36]], 0.06, 'o'); L([[0.02, 0.36], [0.12, 0.5]], 0.05, 'o'); L([[0.02, -0.4], [0.1, -0.5]], 0.05, 'o'); },
  oudjat: ({ C, L, D }) => { C([[-0.46, 0.04], [-0.16, 0.2], [0.16, 0.16], [0.46, 0], [0.12, -0.1], [-0.16, -0.08], [-0.46, 0.04]], 'w', 0.05); D(0, 0.05, 0.12, 'b'); D(0, 0.05, 0.055, 'n'); C([[-0.46, 0.24], [-0.1, 0.38], [0.24, 0.32], [0.5, 0.2]], null, 0.075, 'b'); L([[-0.02, -0.1], [-0.06, -0.42]], 0.06, 'b'); C([[0.08, -0.1], [0.2, -0.34], [0.38, -0.36], [0.4, -0.24], [0.31, -0.24]], null, 0.05, 'b'); },
  roseau: ({ P, L }) => { P([[-0.03, -0.5], [-0.03, -0.1], [-0.16, 0.12], [-0.12, 0.4], [0.06, 0.5], [0.1, 0.2], [0.04, -0.06], [0.04, -0.5]], 'v'); L([[0.0, -0.1], [0, 0.42]], 0.025, 'n'); },
  eau: ({ L }) => { const p = Array.from({ length: 11 }, (_, i) => [-0.5 + i * 0.1, i % 2 ? 0.1 : -0.06]); L(p, 0.085, 'b'); },
  soleil: ({ D }) => { D(0, 0, 0.3, 'r'); D(0, 0, 0.07, 'n'); },
  corbeille: ({ P, L }) => { P([[-0.46, 0.1], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 12; return [0.46 * Math.cos(a), 0.1 + 0.32 * Math.sin(a)]; }), [0.46, 0.1]], 'v'); L([[-0.46, 0.1], [0.46, 0.1]], 0.06, 'o'); },
  kha: ({ P, D }) => { P([[-0.46, -0.2], ...Array.from({ length: 17 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 16; return [0.46 * Math.cos(a), -0.2 + 0.46 * Math.sin(a)]; }), [0.46, -0.2]], 'r'); P([[-0.24, -0.2], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 12; return [0.24 * Math.cos(a), -0.2 + 0.24 * Math.sin(a)]; }), [0.24, -0.2]], 'o'); D(0, -0.13, 0.07, 'b'); },
  kheper: ({ O, L, D }) => { O(0, -0.08, 0.21, 0.27, 'b'); O(0, 0.2, 0.17, 0.12, 'v'); D(0, 0.35, 0.08, 'n'); L([[0, 0.12], [0, -0.33]], 0.02, 'n'); for (const m of [-1, 1]) { L([[m * 0.13, 0.24], [m * 0.32, 0.34], [m * 0.22, 0.5]], 0.045, 'n'); L([[m * 0.19, 0.02], [m * 0.4, 0.04], [m * 0.44, -0.14]], 0.04, 'n'); L([[m * 0.17, -0.2], [m * 0.34, -0.3], [m * 0.28, -0.5]], 0.045, 'n'); } },
  plume: ({ C, L }) => { C([[-0.05, -0.5], [-0.13, -0.1], [-0.13, 0.3], [0.02, 0.5], [0.17, 0.42], [0.18, 0.26], [0.1, 0.28], [0.08, 0], [0.03, -0.5]], 'v', 0.03); L([[-0.01, -0.5], [-0.03, 0.2], [0.05, 0.4]], 0.03, 'w'); },
  bouche: ({ C }) => { C([[-0.46, 0], [0, 0.17], [0.46, 0], [0, -0.17], [-0.46, 0]], 'r', 0.03); },
  pain: ({ P }) => { P([[-0.24, -0.14], ...Array.from({ length: 13 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 12; return [0.24 * Math.cos(a), -0.14 + 0.3 * Math.sin(a)]; }), [0.24, -0.14]], 'o'); },
  vipere: ({ C, L }) => { C([[-0.46, 0.02], [-0.3, 0.12], [-0.14, -0.08], [0.1, 0.02], [0.32, -0.08], [0.48, -0.06]], null, 0.085, 'o'); L([[-0.44, 0.06], [-0.5, 0.2]], 0.03, 'o'); L([[-0.38, 0.09], [-0.38, 0.22]], 0.03, 'o'); },
  jambe: ({ P }) => { P([[-0.1, 0.5], [-0.14, -0.34], [-0.2, -0.48], [0.3, -0.48], [0.26, -0.36], [0.02, -0.34], [0.08, 0.5]], 'r'); },
  caille: ({ C, L, D }) => { C([[-0.36, 0.18], [-0.22, 0.38], [-0.02, 0.36], [0.06, 0.16], [0.3, 0.02], [0.4, -0.12], [0.12, -0.24], [-0.14, -0.14], [-0.2, 0.06], [-0.36, 0.18]], 'o', 0.03); C([[0, 0.02], [0.2, -0.02], [0.36, -0.12], [0.08, -0.16], [0, 0.02]], 'b', 0.02); D(-0.17, 0.25, 0.035, 'n'); L([[-0.02, -0.2], [-0.04, -0.44], [-0.14, -0.46]], 0.035, 'r'); L([[0.08, -0.22], [0.1, -0.44], [0, -0.46]], 0.035, 'r'); },
  ka: ({ L }) => { for (const m of [-1, 1]) L([[0, -0.24], [m * 0.3, -0.24], [m * 0.3, 0.2], [m * 0.24, 0.36], [m * 0.36, 0.42]], 0.09, 'r'); },
  chacal: ({ C, P, D }) => { P([[-0.5, -0.4], [-0.5, -0.24], [0.5, -0.24], [0.5, -0.4]], 'o'); C([[-0.48, 0.18], [-0.3, 0.26], [-0.24, 0.5], [-0.14, 0.26], [-0.06, 0.02], [0.3, 0.02], [0.4, -0.12], [0.36, -0.24], [-0.34, -0.24], [-0.24, -0.1], [-0.28, 0.08], [-0.48, 0.18]], 'n', 0.02); C([[0.36, -0.1], [0.46, -0.24], [0.44, -0.4]], null, 0.05, 'n'); D(-0.28, 0.17, 0.025, 'o'); },
};
export const NAMES = Object.keys(SIGNS);
const TONES = { n: NOIR, w: BLANC, r: ROUGE, o: OR, b: BLEU, v: VERT };
/** Un signe de taille `s`. `tone` : une seule teinte (gravure) ; sinon, polychrome. `flip` : -1, il regarde à droite. */
export function glyph(d, name, x, y, s, { tone = null, flip = 1, ink = NOIR, line = 0.035 } = {}) {
  const q = ([a, b]) => [x + flip * a * s, y + b * s], c = (k) => (k ? tone ?? TONES[k] : null);
  SIGNS[name]({
    P: (p, k) => { d.path(p.map(q), true).fill(c(k)); if (!tone) d.stroke(ink, line * s); },
    L: (p, w, k) => { d.path(p.map(q)); if (!tone) d.stroke(ink, (w + line) * s); d.stroke(c(k), w * s); },
    C: (p, k, w, e) => { d.curve(p.map(q)); if (k) d.fill(c(k)); if (!tone && !k) d.stroke(ink, (w + line) * s); d.stroke(e ? c(e) : tone ?? ink, w * s); },
    O: (a, b, rx, ry, k) => { d.oval(...q([a, b]), rx * s, ry * s).fill(c(k)); if (!tone) d.stroke(ink, line * s); },
    D: (a, b, r, k) => { d.disc(...q([a, b]), r * s).fill(c(k)); if (!tone) d.stroke(ink, line * 0.7 * s); },
  });
}
/** Colonne ou ligne de signes. */
export const text = (d, names, x, y, s, dx, dy, o) => names.forEach((n, i) => glyph(d, n, x + dx * i, y + dy * i, s, o));
/** Cartouche : l'anneau de corde, et le nom du roi inventé. */
export function cartouche(d, x, y, w, h, names = ['soleil', 'corbeille', 'kha'], { fill = BLANC, edge = OR, turn = 0, tone = null } = {}) {
  const { g } = d; g.save(); g.translate(x, y); g.rotate(turn);
  const r = w / 2, p = [...Array.from({ length: 13 }, (_, i) => [r * Math.cos((i * Math.PI) / 12), h / 2 - r + r * Math.sin((i * Math.PI) / 12)]), ...Array.from({ length: 13 }, (_, i) => [r * Math.cos(Math.PI + (i * Math.PI) / 12), -h / 2 + r + r * Math.sin(Math.PI + (i * Math.PI) / 12)])];
  d.path(p, true).fill(fill).stroke(NOIR, w * 0.17).stroke(edge, w * 0.11);
  d.path([[-r, -h / 2 - w * 0.06], [r, -h / 2 - w * 0.06]]).stroke(NOIR, w * 0.17).stroke(edge, w * 0.11);
  const s = Math.min(w * 0.66, ((h - w * 0.5) / names.length) * 0.95); names.forEach((n, i) => glyph(d, n, 0, ((names.length - 1) / 2 - i) * ((h - w * 0.5) / names.length), s, { tone }));
  g.restore();
}
/** Frise de khékérou : bottes de roseaux nouées. */
export function khekher(d, x0, x1, y, h, n) { for (let i = 0; i < n; i++) { const w = (x1 - x0) / n, x = x0 + w * (i + 0.5); d.curve([[x - w * 0.36, y], [x - w * 0.3, y + h * 0.36], [x - w * 0.12, y + h * 0.56], [x - w * 0.3, y + h * 0.98], [x, y + h * 0.8], [x + w * 0.3, y + h * 0.98], [x + w * 0.12, y + h * 0.56], [x + w * 0.3, y + h * 0.36], [x + w * 0.36, y]], true).fill([BLEU, VERT, ROUGE][i % 3]).stroke(NOIR, h * 0.035); d.disc(x, y + h * 0.3, w * 0.15).fill(OR).stroke(NOIR, h * 0.03); d.path([[x - w * 0.16, y + h * 0.56], [x + w * 0.16, y + h * 0.56]]).stroke(OR, h * 0.07); } }
/** Bandeau à damier : la bordure des parois peintes. */
export const ladder = (d, a, b, w, n, from = 0) => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy), nx = (-dy / l) * w * 0.5, ny = (dx / l) * w * 0.5; d.path([a, b]).stroke(NOIR, w * 1.3); for (let i = 0; i < n; i++) { const t0 = (i + 0.08) / n, t1 = (i + 0.92) / n; d.path([[a[0] + dx * t0 + nx, a[1] + dy * t0 + ny], [a[0] + dx * t1 + nx, a[1] + dy * t1 + ny], [a[0] + dx * t1 - nx, a[1] + dy * t1 - ny], [a[0] + dx * t0 - nx, a[1] + dy * t0 - ny]], true).fill([BLEU, BLANC, ROUGE, BLANC, VERT, BLANC][(i + from) % 6]); } };
const HEADS = {
  homme: (F) => { F([[-0.075, 0.99], [0.03, 0.995], [0.062, 0.95], [0.058, 0.925]], NOIR); F([[-0.085, 0.97], [-0.095, 0.86], [-0.085, 0.79], [-0.03, 0.79], [-0.015, 0.9], [0.02, 0.96]], NOIR); },
  roi: (F) => { F([[-0.055, 0.985], [0.02, 0.99], [0.056, 0.95], [0.05, 0.925], [-0.02, 0.93], [-0.03, 0.86], [0.0, 0.78], [-0.075, 0.78], [-0.105, 0.86]], OR); for (let i = 0; i < 5; i++) F([[-0.1 + i * 0.004, 0.87 - i * 0.02], [-0.03, 0.885 - i * 0.022], [-0.03, 0.877 - i * 0.022], [-0.1 + i * 0.004, 0.862 - i * 0.02]], BLEU, true); },
  dame: (F) => { F([[-0.07, 0.985], [0.02, 0.99], [0.05, 0.95], [0.042, 0.925], [-0.02, 0.92], [-0.02, 0.84], [0.0, 0.72], [-0.09, 0.72], [-0.1, 0.87]], NOIR); },
};
/**
 * Une figure de tombe, debout : visage et jambes de profil, épaules de face. Pieds en (x, y), hauteur h, `dir` : sens du regard.
 *  head : homme, roi, dame, chacal, ibis, faucon ; robe : kilt ou fourreau ; hold : ouas, ankh, plume, offrande, haut (bras levés).
 */
export function figure(d, x, y, h, { dir = 1, head = 'homme', skin = ROUGE, dress = null, hold = 'ouas', crown = null, ink = NOIR } = {}) {
  const q = ([a, b]) => [x + dir * a * h, y + b * h], line = 0.0085 * h;
  const F = (p, c, bare) => { d.path(p.map(q), true).fill(c); if (!bare) d.stroke(ink, line); }, S = (p, c, bare) => { d.curve(p.map(q), true).fill(c); if (!bare) d.stroke(ink, line); }, L = (p, w, c) => d.curve(p.map(q)).stroke(ink, (w + 0.014) * h).stroke(c, w * h);
  // Bras d'arrière, jambes, torse.
  const far = hold === 'haut' ? [[0.12, 0.775], [0.21, 0.72], [0.245, 0.88]] : [[0.12, 0.775], [0.2, 0.66], [0.29, 0.68]];
  L(far, 0.042, skin);
  if (!dress || dress === 'pagne') { S([[-0.075, 0.5], [-0.1, 0.27], [-0.115, 0.06], [-0.13, 0.0], [-0.02, 0.0], [-0.055, 0.045], [-0.03, 0.27], [0.03, 0.5]], skin); S([[-0.02, 0.5], [0.055, 0.28], [0.085, 0.06], [0.07, 0], [0.2, 0], [0.135, 0.04], [0.125, 0.28], [0.085, 0.5]], skin); }
  else { S([[-0.085, 0.58], [-0.1, 0.46], [-0.085, 0.24], [-0.095, 0.045], [0.06, 0.045], [0.055, 0.24], [0.08, 0.46], [0.06, 0.58]], dress); F([[-0.09, 0], [-0.09, 0.045], [-0.05, 0.045], [-0.03, 0.02], [0.03, 0]], skin); F([[0.0, 0], [0.005, 0.045], [0.045, 0.045], [0.065, 0.02], [0.13, 0]], skin); }
  S([[-0.155, 0.795], [-0.1, 0.815], [0.1, 0.815], [0.155, 0.795], [0.12, 0.74], [0.062, 0.57], [-0.075, 0.57], [-0.125, 0.74]], dress && dress !== 'pagne' ? dress : skin);
  if (dress && dress !== 'pagne') for (const m of [-1, 1]) L([[m * 0.05, 0.7], [m * 0.075, 0.8]], 0.022, BLANC);
  if (!dress || dress === 'pagne') { F([[-0.085, 0.575], [-0.115, 0.37], [0.15, 0.33], [0.075, 0.575]], BLANC); for (let i = 0; i < 6; i++) d.path([[-0.07 + i * 0.024, 0.565], [-0.095 + i * 0.044, 0.375 - i * 0.006]].map(q)).stroke('rgba(120,80,40,.5)', line * 0.6); F([[0.02, 0.57], [0.055, 0.35], [0.11, 0.345], [0.06, 0.57]], OR); }
  F([[-0.082, 0.555], [-0.08, 0.58], [0.07, 0.58], [0.073, 0.555]], BLEU);
  // Collier ousekh.
  for (const [r, c] of [[0.1, BLEU], [0.083, OR], [0.068, ROUGE], [0.054, VERT]]) { d.path([...Array.from({ length: 13 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 12; return [r * 1.05 * Math.cos(a), 0.825 + r * 0.72 * Math.sin(a)]; })].map(q), true).fill(c); d.stroke(ink, line * 0.6); }
  // Tête.
  const eye = (a, b) => { d.curve([[a - 0.02, b], [a, b + 0.009], [a + 0.02, b + 0.001], [a, b - 0.006]].map(q), true).fill(BLANC).stroke(ink, line * 0.7); d.disc(...q([a + 0.002, b + 0.001]), 0.0058 * h).fill(ink); d.path([[a - 0.02, b], [a - 0.045, b - 0.002]].map(q)).stroke(ink, line * 0.8); d.curve([[a - 0.03, b + 0.018], [a, b + 0.023], [a + 0.024, b + 0.015]].map(q)).stroke(ink, line * 0.9); };
  if (HEADS[head]) { S([[-0.045, 0.82], [-0.035, 0.875], [-0.05, 0.95], [0.01, 0.985], [0.055, 0.945], [0.057, 0.918], [0.078, 0.898], [0.06, 0.888], [0.062, 0.87], [0.045, 0.852], [0.028, 0.85], [0.028, 0.815]], skin); HEADS[head](F); eye(0.026, 0.922); }
  else if (head === 'chacal') { S([[-0.05, 0.82], [-0.045, 0.9], [-0.05, 0.965], [0.0, 0.975], [0.06, 0.945], [0.15, 0.905], [0.155, 0.888], [0.07, 0.88], [0.035, 0.85], [0.035, 0.815]], NOIR); F([[-0.045, 0.95], [-0.05, 1.09], [-0.012, 0.97]], NOIR); F([[-0.012, 0.96], [0.0, 1.075], [0.025, 0.955]], NOIR); F([[-0.07, 0.94], [-0.105, 0.79], [-0.03, 0.79], [-0.02, 0.88]], BLEU); d.disc(...q([0.035, 0.937]), 0.0075 * h).fill(OR); }
  else if (head === 'ibis') { S([[-0.035, 0.82], [-0.03, 0.9], [-0.04, 0.955], [0.005, 0.975], [0.045, 0.94], [0.03, 0.9], [0.03, 0.815]], BLANC); L([[0.035, 0.94], [0.1, 0.925], [0.145, 0.86]], 0.014, NOIR); F([[-0.05, 0.97], [-0.09, 0.79], [-0.03, 0.79], [-0.015, 0.93]], BLEU); d.disc(...q([0.02, 0.943]), 0.0075 * h).fill(NOIR); }
  else if (head === 'faucon') { S([[-0.045, 0.82], [-0.045, 0.94], [0.0, 0.985], [0.05, 0.96], [0.088, 0.915], [0.07, 0.905], [0.035, 0.88], [0.03, 0.815]], OCRE); F([[-0.06, 0.95], [-0.095, 0.79], [-0.03, 0.79], [-0.02, 0.9]], BLEU); eye(0.026, 0.93); L([[0.025, 0.918], [0.02, 0.89]], 0.008, NOIR); }
  if (crown === 'disque') d.disc(...q([0, 1.055]), 0.062 * h).fill(ROUGE).stroke(ink, line).disc(...q([0, 1.055]), 0.045 * h).fill('#c4553a');
  if (crown === 'plume') glyph(d, 'plume', ...q([-0.01, 1.06]), 0.17 * h, { flip: -dir });
  if (crown === 'trone') F([[-0.05, 0.99], [-0.05, 1.12], [-0.01, 1.12], [-0.01, 1.05], [0.05, 1.05], [0.05, 0.99]], OR);
  if (crown === 'double') { S([[-0.055, 0.96], [-0.075, 1.1], [-0.05, 1.12], [-0.04, 1.02], [0.045, 0.99], [0.05, 0.95]], ROUGE); S([[-0.035, 1.01], [-0.02, 1.13], [0.0, 1.18], [0.02, 1.12], [0.035, 0.995]], BLANC); }
  // Bras d'avant, et ce qu'il tient.
  if (hold === 'ouas') { d.path([[0.29, 0.0], [0.29, 0.86]].map(q)).stroke(ink, 0.03 * h).stroke(OR, 0.017 * h); d.path([[0.29, 0.86], [0.33, 0.9], [0.39, 0.865]].map(q)).stroke(ink, 0.034 * h).stroke(OR, 0.02 * h); }
  if (hold === 'offrande') { F([[0.22, 0.7], [0.4, 0.7], [0.36, 0.665], [0.26, 0.665]], OR); d.disc(...q([0.27, 0.72]), 0.022 * h).fill(ROUGE).stroke(ink, line); d.disc(...q([0.315, 0.735]), 0.026 * h).fill(OCRE).stroke(ink, line); d.disc(...q([0.36, 0.72]), 0.022 * h).fill(VERT).stroke(ink, line); }
  if (hold === 'plume') glyph(d, 'plume', ...q([0.3, 0.79]), 0.24 * h, { flip: -dir });
  const near = hold === 'haut' ? [[-0.13, 0.775], [-0.02, 0.66], [0.2, 0.84]] : [[-0.135, 0.775], [-0.17, 0.62], [-0.165, 0.47]];
  L(near, 0.045, skin);
  for (const [a, b] of [[(near[0][0] + near[1][0]) / 2, 0.7]]) d.path([[a - 0.024, b], [a + 0.024, b + 0.004]].map(q)).stroke(OR, 0.02 * h);
  if (hold !== 'haut') glyph(d, 'ankh', ...q([-0.165, 0.415]), 0.13 * h);
}
/** Femme agenouillée aux bras ailés : Isis d'un côté, Nephthys de l'autre. */
export function winged(d, x, y, h, dir, dress, crown) {
  const q = ([a, b]) => [x + dir * a * h, y + b * h], line = 0.012 * h;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 11 - r; i++) { const t = i / 10, a = 0.62 - 1.05 * t, l = (1.05 - 0.2 * r) * (1 - 0.35 * t), o = [0.12 + 0.24 * t * 0.6, 0.66 - 0.18 * t]; const tip = [o[0] + l * Math.cos(a), o[1] + l * 0.75 * Math.sin(a)]; d.path([o, tip].map(q)).stroke(NOIR, (0.072 + 0.014) * h).stroke([[BLEU, CLAIR], [VERT, BLANC], [ROUGE, OR]][r][i % 2], 0.066 * h); }
  d.curve([[-0.2, 0.5], [-0.32, 0.2], [-0.42, 0], [0.34, 0], [0.4, 0.09], [0.12, 0.2], [0.12, 0.5]].map(q), true).fill(dress).stroke(NOIR, line);
  d.path([[-0.17, 0.78], [0.17, 0.78], [0.12, 0.5], [-0.18, 0.5]].map(q), true).fill(dress).stroke(NOIR, line);
  for (const [r, c] of [[0.16, BLEU], [0.13, OR], [0.1, ROUGE]]) d.path(Array.from({ length: 11 }, (_, i) => { const a = Math.PI + (i * Math.PI) / 10; return [r * Math.cos(a), 0.8 + 0.8 * r * Math.sin(a)]; }).map(q), true).fill(c).stroke(NOIR, line * 0.5);
  d.curve([[-0.07, 0.8], [-0.07, 1.02], [0.02, 1.08], [0.09, 1.0], [0.13, 0.94], [0.1, 0.92], [0.08, 0.87], [0.03, 0.85], [0.03, 0.8]].map(q), true).fill(OCRE).stroke(NOIR, line);
  d.path([[-0.12, 1.08], [0.05, 1.1], [0.09, 1.03], [-0.02, 1.0], [-0.02, 0.82], [0.0, 0.68], [-0.13, 0.68], [-0.17, 0.95]].map(q), true).fill(NOIR);
  d.disc(...q([0.05, 0.985]), 0.012 * h).fill(NOIR); d.path([[-0.13, 1.03], [0.085, 1.045]].map(q)).stroke(OR, 0.03 * h);
  if (crown) d.path(crown.map(q), true).fill(OR).stroke(NOIR, line);
}
void TAU;
