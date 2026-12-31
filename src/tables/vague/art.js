// Illustration : une seule estampe, du ciel essuyé au creux de la lame. Aplats, cernes, papier crème.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, FUJI } from './plan.js';
import { C, INSERTS } from './look.js';
import { BLEU, BRUME, CLAIR, ECUME, ENCRE, NUIT, PAPIER, PRUSSE, ROUGE, SABLE, column, dice, foam, scales, skiff, smooth, wash, water } from './estampe.js';

export const FONT = '"Baskerville", "Hoefler Text", Georgia, serif';
export const plastics = () => plasticsArt({ colors: [PRUSSE, PRUSSE], ink: ENCRE, edge: ECUME, n: 4, motif: ({ g }) => {
  scales(g, 0, 0.15, W, 1.0, 0.0135, [ECUME, BLEU]);
  for (const m of [(x) => x, mirror]) { const x = m(X(-0.125)); g.beginPath(); g.arc(x, 0.262, 0.0205, 0, 7); g.fillStyle = ROUGE; g.fill(); g.strokeStyle = ECUME; g.lineWidth = 0.0014; g.stroke(); column(g, '波', x, 0.262, 0.024, ECUME); }
} });
/** Le cachet : rouge vermillon, le caractère de la vague en réserve. Imprimé sur le plateau et sur la fenêtre. */
export function seal(g) {
  g.beginPath(); g.arc(...C, 0.0735, 0, 7); g.fillStyle = ROUGE; g.fill();
  g.beginPath(); g.arc(...C, 0.0665, 0, 7); g.strokeStyle = PAPIER; g.lineWidth = 0.0016; g.stroke();
  column(g, '浪', C[0], C[1] - 0.001, 0.088, PAPIER);
}
export function art() {
  const d = new Draw({ ink: ENCRE, cream: ECUME, line: SABLE, lane: PRUSSE, seed: 36, font: FONT }), { g } = d, rnd = dice(1831);
  g.fillStyle = PAPIER; g.fillRect(-0.01, -0.01, W + 0.02, 1.3);
  // Ciel : papier, tampon essuyé vers l'horizon, nuages en réserve.
  wash(g, -0.01, W + 0.01, 1.23, 0.86, '92,98,104', 0.85); wash(g, -0.01, W + 0.01, 0.8, 1.06, '163,156,136', 0.75);
  for (const [x, y, w, h] of [[0.42, 1.09, 0.13, 0.016], [0.36, 1.125, 0.1, 0.012], [0.5, 1.045, 0.1, 0.014]]) { d.curve([[x - w, y], [x - w * 0.5, y + h], [x, y + h * 0.7], [x + w * 0.6, y + h * 1.1], [x + w, y], [x + w * 0.4, y - h * 0.6], [x - w * 0.4, y - h * 0.5]], true).fill('rgba(244,236,214,.8)'); }

  // Au loin, à droite : la houle du large, en gris bleu, sous la montagne.
  const far = smooth([[0.27, 0.86], [0.33, 0.872], [0.4, 0.846], [0.47, 0.86], [0.62, 0.9]]), farB = smooth([[0.27, 0.66], [0.33, 0.68], [0.4, 0.66], [0.47, 0.64], [0.62, 0.62]]);
  water(g, far, farB, { base: '#7fa4b2', bands: [CLAIR, '#c9d6cc', BLEU], n: 7 });
  foam(g, far, 0.013, -1, rnd, { spray: 1, thick: 0.8 });

  // La lame : son dos monte du bord gauche, sa crête s'effondre vers la droite.
  const back = smooth([[-0.02, 0.8], [0.03, 0.94], [0.08, 1.03], [0.14, 1.085], [0.21, 1.1], [0.275, 1.07], [0.315, 1.0], [0.325, 0.93]], 90), belly = smooth([[-0.02, 0.5], [0.05, 0.55], [0.1, 0.62], [0.135, 0.72], [0.165, 0.81], [0.2, 0.86], [0.235, 0.875], [0.262, 0.862]], 90);
  water(g, back, belly, { n: 12, bands: [BLEU, ECUME, NUIT, CLAIR] });
  foam(g, back.slice(18), 0.03, -1, rnd, { spray: 2, lean: -0.35 });
  foam(g, back.slice(52), 0.021, -1, rnd, { spray: 2, lean: -0.9 });

  // Son ventre : l'eau aspirée remonte vers la crête.
  water(g, belly, smooth([[-0.02, 0.58], [0.05, 0.59], [0.1, 0.61], [0.14, 0.63], [0.175, 0.645], [0.205, 0.655], [0.235, 0.655], [0.27, 0.645]], 90), { n: 9, base: PRUSSE, bands: [BLEU, CLAIR, NUIT, ECUME, BLEU] });

  // Le creux : la mer se vide vers le bas et remonte à droite, tout le milieu du plateau.
  const lip = smooth([[-0.02, 0.62], [0.06, 0.61], [0.14, 0.64], [0.21, 0.665], [0.3, 0.65], [0.39, 0.64], [0.48, 0.67], [0.62, 0.76]], 90), deep = smooth([[-0.02, 0.36], [0.08, 0.34], [0.16, 0.29], [0.24, 0.255], [0.32, 0.25], [0.42, 0.285], [0.5, 0.33], [0.62, 0.38]], 90);
  water(g, lip, deep, { n: 13, base: '#c9d8cf', bands: [CLAIR, ECUME, '#6f9db4', PAPIER] });
  foam(g, lip.slice(0, 26), 0.017, -1, rnd, { spray: 1 }); foam(g, lip.slice(74), 0.018, 1, rnd, { spray: 2 });

  // La vague de devant : sombre, coiffée d'écume, sous les batteurs.
  const front = smooth([[-0.02, 0.335], [0.05, 0.36], [0.11, 0.33], [0.17, 0.262], [0.24, 0.226], [0.33, 0.226], [0.4, 0.262], [0.46, 0.335], [0.53, 0.36], [0.62, 0.32]], 100), floor = smooth([[-0.02, -0.05], [0.05, -0.05], [0.11, -0.05], [0.17, -0.05], [0.24, -0.05], [0.33, -0.05], [0.4, -0.05], [0.46, -0.05], [0.53, -0.05], [0.62, -0.05]], 100);
  water(g, front, floor, { n: 11, bands: [BLEU, NUIT, CLAIR, NUIT], base: PRUSSE });
  foam(g, front.slice(0, 40), 0.02, -1, rnd, { spray: 1 }); foam(g, front.slice(60), 0.02, 1, rnd, { spray: 1 }); foam(g, front.slice(36, 65), 0.014, -1, rnd, { spray: 1 });

  // Deux barques peintes, prises dans le creux.
  skiff(g, X(-0.158), 0.482, 0.036, 0.35); skiff(g, X(0.162), 0.476, 0.034, -0.3);
  // La baie du Fuji : eau calme, dorée par la montagne.
  g.save(); d.path([[X(-0.0265), 0.655], [X(0.0975), 0.655], [X(0.0975), 0.885], [X(-0.0265), 0.905]], true); g.clip();
  g.fillStyle = '#d9d2b6'; g.fillRect(X(-0.03), 0.64, 0.14, 0.28); wash(g, X(-0.03), X(0.1), 0.65, 0.8, '18,48,90', 0.85); wash(g, X(-0.03), X(0.1), 0.92, 0.82, '181,42,28', 0.35);
  for (let i = 0; i < 9; i++) { const y = 0.67 + i * 0.024, a = 0.0035 * (1 - i / 11); d.path(Array.from({ length: 30 }, (_, j) => [X(-0.028) + j * 0.0045, y + a * Math.sin(j * 0.9 + i * 1.4)])).stroke(i < 4 ? ECUME : PRUSSE, 0.0011); }
  g.restore();
  // Médaillon : écailles de vagues, puis le cachet.
  d.disc(...C, 0.119).fill(ENCRE).disc(...C, 0.1172).fill(ECUME).disc(...C, 0.1155).fill(PRUSSE);
  g.save(); d.disc(...C, 0.1145); g.clip(); scales(g, C[0] - 0.12, C[1] - 0.12, C[0] + 0.12, C[1] + 0.12, 0.012, ['#1f4a7c', PRUSSE], NUIT); g.restore();
  d.disc(...C, 0.0765).fill(ECUME).disc(...C, 0.0748).fill(ENCRE);
  seal(g);

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034, BLEU); for (let i = 0; i < 6; i++) { const y = 0.685 + i * 0.04; d.path(Array.from({ length: 13 }, (_, j) => [m(0.034) - 0.015 + j * 0.0025, y + 0.004 * Math.sin(j * 1.05)])).stroke(ECUME, 0.0016); } }
  d.lane([[X(0.194), 0.66], [X(0.194), 0.84]], 0.046, PRUSSE);
  for (let i = 0; i < 4; i++) { const y = 0.725 + i * 0.032; d.path(Array.from({ length: 13 }, (_, j) => [X(0.194) - 0.02 + j * 0.0033, y + 0.004 * Math.sin(j * 1.05 + i)])).stroke(CLAIR, 0.0014); }
  d.hole(FUJI.x, FUJI.y, FUJI.r, ROUGE);
  for (const b of BUMPERS) d.disc(...b, 0.037).fill(ENCRE).disc(...b, 0.0357).fill(ROUGE).disc(...b, 0.0338).fill(ENCRE);
  // Le cartouche de l'estampe, et la signature.
  d.path([[X(-0.213), 1.045], [X(-0.187), 1.045], [X(-0.187), 1.152], [X(-0.213), 1.152]], true).fill(PAPIER).stroke(ENCRE, 0.0014);
  column(g, '神奈川沖浪裏', X(-0.2), 1.142, 0.015, ENCRE);
  d.banner('LA GRANDE VAGUE', 0.246, 0.093, 0.0112, 2, { fill: ROUGE, edge: ECUME, size: 0.0112, spacing: 0.0012 });
  // Noms des tirs : de petits cartouches de papier, encre au trait.
  const TIRS = { 'orbite-g': 'LA CÔTE', maree: 'MARÉE', crete: 'LA CRÊTE', ecume: 'LA LAME', fuji: 'LE FUJI', vent: 'VENT DU SUD', moulin: 'MOULIN', 'orbite-d': 'LA CÔTE' };
  for (const q of INSERTS) { const s = q.arrow === undefined ? null : TIRS[q.name.replace('fleche-', '')]; if (!s) continue; const w = 0.003 + s.length * 0.0018, y = q.y - 0.0205; d.path([[q.x - w, y - 0.0036], [q.x + w, y - 0.0036], [q.x + w, y + 0.0036], [q.x - w, y + 0.0036]], true).fill(ECUME).stroke(ENCRE, 0.0008); d.text(s, q.x, y, 0.0043, ENCRE, { spacing: 0.0003, edge: 0 }); }
  d.inserts(INSERTS, {
    'mission-1': ['PÊCHEURS'], 'mission-2': ['MARÉE'], 'mission-3': ['36 VUES'], 'mission-4': ['ÉCUME'], 'mission-5': ['VENT'], 'mission-6': ['PONT'], cap: ['PLANCHE'], extra: ['EN PLUS'], 'album-1': ['12'], 'album-2': ['24'], 'album-3': ['36'], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  void AXIS; void BRUME;
  return d.grain(14000).canvas;
}
