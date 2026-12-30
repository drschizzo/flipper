// Illustration : affiche de fête foraine, une nuit d'été. Tout est tracé ici.
import { AXIS, H, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, CAPTIVE, DUCKS, FLOOR_DISC, TOWER, WHEEL, ZORA } from './plan.js';
import { INSERTS } from './look.js';

const RED = '#b3252a', CREAM = '#f3e3bb', GOLD = '#e2a238', INK = '#150f26', BLUE = '#22418e';
export const plastics = () => plasticsArt({ colors: ['#b3252a', '#f3e3bb'], ink: INK, edge: GOLD, n: 30 });
export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#26194f', seed: 7 }), { g } = d;
  d.sky([[0, '#f0a24a'], [0.1, '#e4743f'], [0.2, '#b63f55'], [0.33, '#5e2a6e'], [0.5, '#2e1f5c'], [0.75, '#1a1746'], [1, '#0d0c2c']]);
  // Rayons du chapiteau, autour du plateau tournant.
  const C = [FLOOR_DISC.x, FLOOR_DISC.y];
  d.rays(...C, 30, 0.9, ['rgba(255,214,140,.16)', 'rgba(20,10,40,.10)']);
  // Ciel : étoiles et feux d'artifice.
  for (let i = 0; i < 260; i++) { const x = d.rnd() * W, y = 0.5 + 0.72 * d.rnd(), r = 0.0006 + 0.0016 * d.rnd(); (i % 9 ? d.disc(x, y, r) : d.star(x, y, r * 3.2, 4, 0, 0.25)).fill(`rgba(255,240,205,${0.35 + 0.6 * d.rnd()})`); }
  for (const [u, y, r, c] of [[-0.19, 0.99, 0.075, '#ff7a6a'], [0.06, 1.06, 0.085, '#ffd06a'], [0.18, 1.1, 0.055, '#7ac8ff'], [-0.06, 1.12, 0.05, '#c79bff'], [0.075, 0.83, 0.05, '#8affc0']]) {
    for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283, q = r * (0.82 + 0.18 * Math.sin(i * 5)); d.path([[X(u) + 0.24 * q * Math.cos(a), y + 0.24 * q * Math.sin(a)], [X(u) + q * Math.cos(a), y + q * Math.sin(a) - 0.05 * q]]).stroke(c, 0.0012); d.disc(X(u) + q * 1.06 * Math.cos(a), y + q * 1.06 * Math.sin(a) - 0.05 * q, 0.0016).fill(CREAM); }
  }
  // Guirlandes de fanions qui descendent vers le joueur.
  for (const m of [(x) => x, mirror]) for (const [a, b, sag] of [[[0.012, 0.6], [X(-0.075), 0.545], 0.035], [[0.012, 0.5], [X(-0.09), 0.46], 0.03]]) {
    const at = (t) => [m(a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t)];
    d.path(Array.from({ length: 31 }, (_, i) => at(i / 30))).stroke(INK, 0.0018);
    for (let i = 0; i < 11; i++) { const p = at((i + 0.1) / 11), q = at((i + 0.85) / 11); d.path([p, q, [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 0.0155]], true).fill([RED, CREAM, GOLD, BLUE][i % 4]).stroke(INK, 0.0009); }
  }
  // Chapiteau peint au pied de la table.
  for (let i = -7; i < 7; i++) d.path([[AXIS + i * 0.02, 0.335], [AXIS + (i + 1) * 0.02, 0.335], [AXIS + (i + 1) * 0.05, 0.12], [AXIS + i * 0.05, 0.12]], true).fill(i % 2 ? 'rgba(179,37,42,.85)' : 'rgba(243,227,187,.9)');
  for (let i = -7; i < 7; i++) d.disc(AXIS + (i + 0.5) * 0.02, 0.335, 0.01).fill(i % 2 ? RED : CREAM).stroke(INK, 0.0008);
  // Autour du plateau tournant : cadran de minuit.
  d.rings(...C, [[0.0915, INK], [0.09, GOLD], [0.0885, INK], [0.0875, '#3a1a5e'], [0.0625, INK], [0.061, CREAM], [0.0585, INK]]);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; d.path([[C[0] + 0.0635 * Math.cos(a), C[1] + 0.0635 * Math.sin(a)], [C[0] + (i % 5 ? 0.0655 : 0.0672) * Math.cos(a), C[1] + (i % 5 ? 0.0655 : 0.0672) * Math.sin(a)]]).stroke(CREAM, i % 5 ? 0.0005 : 0.0012); }

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); d.chevrons(m(0.034), 0.68, 0.872, 5, GOLD); }
  d.lane([[X(-0.125), 0.665], [X(-0.125), 0.78]], 0.036); d.chevrons(X(-0.125), 0.69, 0.76, 3, GOLD);
  d.lane([[WHEEL.x, 0.665], [WHEEL.x, 0.79]], 0.036, '#4a1a3a'); d.chevrons(WHEEL.x, 0.69, 0.75, 3, '#ffb648');
  d.lane([[CAPTIVE.x, CAPTIVE.y + 0.004], [CAPTIVE.x, CAPTIVE.back - 0.004]], 0.02);
  // Chaîne des canards : une mare rayée.
  g.fillStyle = INK; g.fillRect(DUCKS.x0 - 0.012, 0.698, DUCKS.x1 - DUCKS.x0 + 0.024, 0.043);
  g.fillStyle = '#1f6f9a'; g.fillRect(DUCKS.x0 - 0.0105, 0.6995, DUCKS.x1 - DUCKS.x0 + 0.021, 0.04);
  for (let i = 0; i < 5; i++) d.path(Array.from({ length: 24 }, (_, j) => [DUCKS.x0 - 0.0095 + (j / 23) * (DUCKS.x1 - DUCKS.x0 + 0.019), 0.704 + i * 0.0078 + 0.0014 * Math.sin(j * 1.25 + i)])).stroke('#9fdcf0', 0.0009);
  d.slot([DUCKS.x0 - 0.008, DUCKS.y], [DUCKS.x1 + 0.008, DUCKS.y], 0.006);
  // Zora : un œil dans des rayons.
  d.rays(ZORA.x, ZORA.y, 18, 0.034, ['#7dffb0', '#173d3a']); d.hole(ZORA.x, ZORA.y, ZORA.r, '#173d3a'); d.hole(WHEEL.x, WHEEL.y, 0.0205);
  for (const b of BUMPERS) d.bumper(b, 0.0235, RED);
  d.rings(TOWER.x, TOWER.y, [[0.06, INK], [0.0585, GOLD], [0.0565, '#3a1a5e'], [0.032, INK], [0.0305, CREAM], [0.029, RED]]);
  for (let i = 0; i < 3; i++) d.slot([0.5335, 0.5425 - i * 0.033], [0.5335, 0.5145 - i * 0.033]);
  d.banner('MINUIT À LA FOIRE', 0.245, 0.092, 0.0115, 2, { fill: BLUE, edge: GOLD, size: 0.0104, spacing: 0.0008 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['TOUR DE NUIT'], 'fleche-russes': ['GRAND HUIT'], 'fleche-passe': ['MANÈGES'], 'fleche-roue': ['GRANDE ROUE'], 'fleche-zora': ['ZORA'], 'fleche-canard': ['TIR'], 'fleche-tour': ['TOBOGGAN'], 'fleche-captif': ['MAILLOCHE'], 'fleche-orbite-d': ['TOUR DE NUIT'],
    'mission-1': ['CANARDS'], 'mission-2': ['VERTIGE'], 'mission-3': ['CHEVAUX'], 'mission-4': ['BARBE'], 'mission-5': ['MAGIE'], 'mission-6': ['MINUIT'], 'nacelle-2': ['NACELLES', 0, -0.012],
    cap: ['VOYANTE', 0.014, -0.012], extra: ['BILLE EN PLUS', -0.014, -0.012], frenesie: ['FRÉNÉSIE', -0.02, -0.012], manege: ['MANÈGE', 0.02, -0.012], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  return d.grain().canvas;
}
void H;
