// Illustration : un seul grand tableau, de la vitre au tablier. Le ciel tourne autour des vrais tourbillons ; les blés sont sous les batteurs.
import { AXIS, W, X, mirror } from '../../kit/cabinet.js';
import { Draw, plasticsArt } from '../../view/draw.js';
import { BUMPERS, MOON, STREET, SWIRLS } from './plan.js';
import { C, INSERTS, SKY } from './look.js';
import { NIGHT, cover, dice, flower, heaven, hex, house, mix, touch } from './pate.js';

const INK = '#081030', CREAM = '#fbf0c4', GOLD = '#f2bd2c';
export const FONT = '"Cochin", "Hoefler Text", "Palatino Linotype", Georgia, serif';
const FIELD = { swirls: [{ ...SWIRLS[0], r: 0.1, warm: true }, { ...SWIRLS[1], r: 0.062 }, { ...SWIRLS[2], r: 0.062 }, { x: X(-0.158), y: 0.463, r: 0.048 }, { x: X(0.163), y: 0.47, r: 0.05, way: -1 }], stars: [...SKY.map((s) => ({ ...s })), { x: MOON.x, y: MOON.y, r: 0.07 }, { x: X(-0.243), y: 0.36, r: 0.03 }, { x: X(0.245), y: 0.585, r: 0.03 }, { x: X(-0.2), y: 0.615, r: 0.018 }, { x: X(0.115), y: 0.522, r: 0.019 }, { x: X(-0.118), y: 0.522, r: 0.019 }] };
const sky = heaven(FIELD);
const wave = (x, y0, a, f, p) => y0 + a * Math.sin(x * f + p) + a * 0.4 * Math.sin(x * f * 2.2 + p * 1.7);
/** Les lignes du paysage, de l'horizon au premier plan. */
const RIDGE = [(x) => wave(x, 0.338, 0.014, 11, 0.4), (x) => wave(x, 0.29, 0.011, 15, 2.2), (x) => wave(x, 0.222, 0.007, 13, 4)];
const HILL = ['#1a3a86', '#2c5ca8', '#3f7ab8', '#15306e', '#5a96c4'].map(hex), WOOD = ['#14402e', '#1f5a3a', '#2f6e44', '#0f2f2a', '#5a8a48'].map(hex), WHEAT = ['#e2a01c', '#f5c230', '#c97a14', '#ffd95a', '#b8921e', '#8a7a22'].map(hex);
function land(rnd) {
  const pick = (list) => list[(rnd() * list.length) | 0];
  return (x, y) => {
    const i = y > RIDGE[0](x) ? -1 : y > RIDGE[1](x) ? 0 : y > RIDGE[2](x) ? 1 : 2;
    if (i < 0) return null;
    const f = RIDGE[i], a = Math.atan2(f(x + 0.004) - f(x - 0.004), 0.008);
    if (i === 2) return { c: pick(WHEAT), a: 1.25 + 0.5 * Math.sin(x * 19 + y * 26), k: 0.95 };
    return { c: pick(i ? WOOD : HILL), a: a + (i ? 0.55 * Math.sin(x * 70 + y * 90) : 0.12), k: i ? 0.7 : 1 };
  };
}
export const plastics = () => plasticsArt({ colors: ['#17306a', '#1d3f9c'], ink: INK, edge: '#f2bd2c', n: 12, motif: (d) => {
  const rnd = dice(77), at = heaven({ swirls: [X(-0.125), X(0.125)].map((x) => ({ x, y: 0.262, r: 0.045, warm: true })) });
  cover(d.g, [0, 0.15, W, 0.95], 9000, { len: 0.021, w: 0.0034, at, rnd });
  for (const m of [(x) => x, mirror]) flower(d.g, m(X(-0.125)), 0.262, 0.0085, 0.0225, rnd, { n: 15 });
} });
/** Le tournesol du médaillon : imprimé sur le plateau, et sur les quartiers de la fenêtre. */
export const sunflower = (g) => flower(g, ...C, 0.036, 0.0745, dice(41), { n: 26 });

export function art() {
  const d = new Draw({ ink: INK, cream: CREAM, line: GOLD, lane: '#122a6c', seed: 31, font: FONT }), { g } = d, rnd = dice(1889);
  g.fillStyle = '#142a78'; g.fillRect(0, 0, W, 2);
  // Le ciel, en trois couches : larges aplats, touches, puis petits traits clairs.
  const night = (x, y) => (y > RIDGE[0](x) - 0.004 ? sky(x, y) : null);
  cover(g, [-0.01, 0.3, W, 1.24], 7000, { len: 0.034, w: 0.0064, at: night, rnd });
  cover(g, [-0.01, 0.3, W, 1.24], 15000, { len: 0.023, w: 0.0036, at: night, rnd });
  const spark = (x, y) => { const q = night(x, y); return q && rnd() > 0.55 ? { ...q, c: mix(q.c, [225, 236, 220], 0.35), k: 0.6 } : null; };
  cover(g, [0, 0.33, W, 1.23], 5200, { len: 0.018, w: 0.0022, at: spark, rnd });
  // Le paysage : collines, vergers, blés.
  const field = land(rnd);
  cover(g, [-0.01, -0.01, W, 0.37], 4200, { len: 0.022, w: 0.0056, at: field, rnd });
  cover(g, [-0.01, -0.01, W, 0.37], 6800, { len: 0.017, w: 0.0033, at: field, rnd });
  for (const [i, c, w] of [[0, '#07123a', 0.0032], [1, '#081f1c', 0.0028], [2, '#5a3a0c', 0.0022]]) { const p = Array.from({ length: 61 }, (_, j) => { const x = -0.01 + (j / 60) * (W + 0.02); return [x, RIDGE[i](x)]; }); d.path(p).stroke(c, w); }
  // Hameau au pied de la colline, de part et d'autre du médaillon ; son clocher répond au vrai.
  const towns = [[[96, 130, 184], [122, 62, 38]], [[202, 168, 88], [44, 42, 94]], [[136, 158, 186], [138, 74, 40]], [[70, 104, 168], [92, 48, 40]]];
  [[-0.228, 0.318, 0.022, 0.014], [-0.196, 0.312, 0.018, 0.011], [0.202, 0.322, 0.021, 0.013], [0.236, 0.314, 0.019, 0.012]].forEach(([u, y, w, h], i) => house(g, X(u), y, w, h, towns[i], rnd));
  // Le village du haut : sous l'horizon de tôle, là où la bille ne va pas.
  d.path([[X(-0.222), 0.65], [X(STREET.u0), 0.65], [X(STREET.u0), 0.8], [X(-0.222), 0.885]], true).fill('#16306e');
  g.save(); d.path([[X(-0.222), 0.65], [X(STREET.u0), 0.65], [X(STREET.u0), 0.8], [X(-0.222), 0.885]], true); g.clip();
  cover(g, [X(-0.23), 0.64, X(-0.08), 0.89], 900, { len: 0.018, w: 0.0036, rnd, at: (x, y) => ({ c: mix(hex('#1c4a52'), NIGHT[(rnd() * 4) | 0], 0.6), a: 0.5 * Math.sin(x * 40 + y * 30) }) });
  [[-0.166, 0.79, 0.024, 0.017], [-0.135, 0.768, 0.026, 0.018], [-0.168, 0.735, 0.026, 0.018], [-0.132, 0.708, 0.022, 0.016]].forEach(([u, y, w, h], i) => house(g, X(u), y, w, h, towns[(i + 1) % 4], rnd, 1 + (i % 2)));
  g.restore();
  // La rue : pavés de lumière, comme devant le café.
  g.save(); d.path([[X(STREET.u0), 0.655], [X(STREET.u1), 0.655], [X(STREET.u1), 0.81], [X(STREET.u0), 0.81]], true); g.clip();
  cover(g, [X(STREET.u0) - 0.01, 0.645, X(STREET.u1) + 0.01, 0.82], 620, { len: 0.012, w: 0.0044, rnd, at: (x, y) => ({ c: rnd() > 0.35 ? [232, 172 + 40 * rnd(), 62] : [110, 128, 176], a: 0.25 * Math.sin(x * 160 + y * 90) }) });
  g.restore();
  // La baie de la lune, dorée autour du trou.
  g.save(); d.path([[X(0.093), 0.645], [X(0.222), 0.645], [X(0.222), 0.826], [X(0.093), 0.806]], true); g.clip();
  cover(g, [X(0.08), 0.68, X(0.23), 0.84], 900, { len: 0.016, w: 0.0036, rnd, at: heaven({ stars: [{ x: MOON.x, y: MOON.y, r: 0.082 }] }) });
  g.restore();
  // Médaillon : le tournesol, sur un disque de nuit.
  d.disc(...C, 0.119).fill(INK).disc(...C, 0.1172).fill(GOLD).disc(...C, 0.1152).fill(INK);
  g.save(); d.disc(...C, 0.1142); g.clip();
  const around = heaven({ swirls: [{ x: C[0], y: C[1], r: 0.2 }] });
  cover(g, [C[0] - 0.12, C[1] - 0.12, C[0] + 0.12, C[1] + 0.12], 2400, { len: 0.022, w: 0.0036, rnd, at: (x, y) => { const q = around(x, y); return { ...q, c: mix(q.c, hex('#0f2468'), 0.62), a: Math.atan2(y - C[1], x - C[0]) + Math.PI / 2 }; } });
  g.restore();
  sunflower(g);

  d.bottom();
  for (const m of [(x) => x, mirror]) { d.lane([[m(0.034), 0.66], [m(0.034), 0.93]], 0.034); d.chevrons(m(0.034), 0.69, 0.88, 5, GOLD); }
  for (const m of [(x) => x, mirror]) cover(g, [m(0.034) - 0.0165, 0.655, m(0.034) + 0.0165, 0.935], 260, { len: 0.02, w: 0.0034, rnd, at: (x, y) => (Math.abs(x - m(0.034)) < 0.0135 ? { c: NIGHT[(rnd() * 4) | 0], a: 1.571 + 0.25 * Math.sin(y * 50) } : null) });
  for (const m of [(x) => x, mirror]) d.chevrons(m(0.034), 0.69, 0.88, 5, GOLD);
  d.hole(MOON.x, MOON.y, MOON.r, '#3a2408');
  for (const b of BUMPERS) d.disc(...b, 0.037).fill('#0c1a4c').stroke(GOLD, 0.0012);
  // Cernes des tourbillons : le disque peint tourne dedans.
  for (const s of SWIRLS) d.disc(s.x, s.y, s.r * 0.94 + 0.0014).fill(INK);
  // Les corbeaux, sur les blés.
  for (const [u, y, s] of [[-0.052, 0.188, 0.012], [0.03, 0.2, 0.0095], [0.066, 0.176, 0.011], [-0.012, 0.168, 0.008]]) for (const w of [-1, 1]) touch(g, [[X(u), y], [X(u) + w * s * 0.5, y + s * 0.42], [X(u) + w * s, y + s * 0.12]], 0.0024, [16, 18, 34], rnd);
  d.banner('LA NUIT ÉTOILÉE', 0.246, 0.093, 0.0112, 2, { fill: '#17306a', edge: GOLD, size: 0.0114, spacing: 0.0011 });
  d.inserts(INSERTS, {
    'fleche-orbite-g': ['COUCHANT'], 'fleche-chambre': ['CHAMBRE'], 'fleche-toits': ['LES TOITS'], 'fleche-tourbillon': ['LA RUE'], 'fleche-cloche': ['CLOCHER'], 'fleche-spirale': ['SPIRALE'], 'fleche-lune': ['LA LUNE'], 'fleche-orbite-d': ['LEVANT'],
    'mission-1': ['OURSE'], 'mission-2': ['MISTRAL'], 'mission-3': ['VILLAGE'], 'mission-4': ['IRIS'], 'mission-5': ['CHAMBRE'], 'mission-6': ['THÉO'], cap: ['TOILE'], extra: ['EN PLUS'], 'tour-2': ['TROIS TOURS', 0, -0.0122], 'lune-2': ['LUNE', 0, 0.0105], relance: ['RELANCE', 0, -0.018, 0.0052],
  });
  void AXIS;
  return d.canvas;
}
