// La Grande Vague : voyants, lampes, lanternes, mont Fuji en lames de bois laqué, portique rouge, échelle de marée.
import { LANE, LEFT, X } from '../../kit/cabinet.js';
import { arrow, bottomInserts, lamps, ringOf, rowOf, spot } from '../../kit/look.js';
import { ball3, box, cyl, hoop, plate, standing, tube, turned } from '../../view/geo.js';
import { BOATS, BUMPERS, CREST, FUJI, HOLLOW, RAMPS, SEAL, build } from './plan.js';

export { build };
export const FLOOR = [0.5, 0.5, 0.44];
export const PRINT = [0.42, 0.44, 0.42];
export const FLIPPER = { cap: '#f4ead0', band: '#b52a1c', hub: 'brass', spinner: '#b52a1c' };
export const noDomes = true;
export const DOMES = [[1, 0.62, 0.26], [1, 0.62, 0.26], [1, 0.62, 0.26]];
export const C = [SEAL.x, SEAL.y];
const PLANCHES = [0xffd79a, 0x7fc4ff, 0xff8a6a, 0xf4f4e4, 0x9fe0d0, 0xffb0b8], BLUE = 0x5fb0ff, RED = 0xff5038;
export const INSERTS = [
  arrow('orbite-g', -0.207, 0.552, 0.034, 0.7, BLUE), arrow('maree', -0.167, 0.56, X(-0.201), 0.634, 0x7fe0d8), arrow('crete', -0.127, 0.566, RAMPS.crete[0][0], 0.628, RED), arrow('ecume', -0.072, 0.576, HOLLOW.x, HOLLOW.y, 0xf6f6ea),
  arrow('fuji', 0.02, 0.58, FUJI.x, FUJI.y, 0xffc24a), arrow('vent', 0.095, 0.572, RAMPS.vent[0][0], 0.628, RED), arrow('moulin', 0.158, 0.56, X(0.193), 0.71, 0x9fe0a0), arrow('orbite-d', 0.212, 0.548, 0.5265, 0.7, BLUE),
  ...BOATS.map(([x], i) => spot(`barque-${i + 1}`, x, 0.669, 0xffc060, 0.0062)),
  ...rowOf('neige', 3, [X(0.006), 0.806], [X(0.066), 0.806], 0xe8f4ff, 0.0066),
  ...ringOf('mission', 6, C, 0.1, 208, 332, PLANCHES, 0.0084),
  ...ringOf('album', 3, C, 0.1, 116, 64, 0xffd070, 0.0076),
  ...rowOf('maree', 3, [0.0465, 0.578], [0.0465, 0.614], 0x7fe0d8, 0.0056),
  ...rowOf('grain', 4, [X(0.194), 0.649], [X(0.194), 0.694], 0x9fe0a0, 0.0054),
  ...rowOf('vue', 3, [0.0415, 0.467], [0.0415, 0.535], 0xffe0a0, 0.0062),
  spot('cachet', 0.5165, 0.519, RED, 0.0062),
  spot('cap', X(-0.1335), 0.374, 0x9fe0d0), spot('extra', X(0.1335), 0.374, RED),
  ...bottomInserts(0x9fd0ff, 0xff9a5a),
];
export const PEAK = { x: X(0.037), y: 0.8895, z: 0.039 };
export const GAUGE = { x: X(-0.201), y: 0.655 };
export const LAMPS = lamps({
  tint: [1, 0.8, 0.54], cold: [0.5, 0.68, 1],
  general: [
    [X(-0.234), 0.63], [X(0.234), 0.625], [X(-0.013), 0.914], [X(0.118), 0.868], [0.543, 0.396], [X(-0.17), 0.79], [X(0.13), 0.745],
    // Au large, la bille passe partout : lumière sans ampoule.
    ...[[-0.2, 1.05], [-0.09, 1.11], [0.05, 1.12], [0.15, 1.07], [0.235, 1.0]].map(([u, y]) => ({ at: [X(u), y, 0.06], power: 0.0036, bare: true })),
    { at: [HOLLOW.x, 0.74, 0.085], power: 0.0026, bare: true }, { at: [PEAK.x, 0.83, 0.075], power: 0.0022, bare: true },
  ],
  bumpers: BUMPERS.flatMap(([x, y], i) => [0.5, 2.6, 4.7].map((a) => ({ at: [x + 0.034 * Math.cos(a), y + 0.034 * Math.sin(a), 0.034], color: DOMES[i], power: 0.0085 }))),
  mood: [
    { at: [CREST[0], CREST[1] - 0.05, 0.1], color: [0.7, 0.9, 1], power: 0.007 },
    { at: [FUJI.x, FUJI.y - 0.01, 0.06], color: [1, 0.7, 0.4], power: 0.005 },
    { at: [X(-0.14), 1.29, 0.14], color: [0.65, 0.82, 1], power: 0.016 }, { at: [X(0.15), 1.29, 0.13], color: [1, 0.72, 0.42], power: 0.018 },
  ],
});
export const LAQUE = { rouge: 'paint#a8231a', noir: 'paint#16120f', prusse: 'paint#12305a', bleu: 'paint#2f6496', clair: 'paint#8fb6c4', ecume: 'matte#f6efdc', miel: 'wood#c08a48' };

/** Bouées : lanternes de papier, cerclées de bambou, coiffées de laque noire. */
export const bumper = (k, [x, y], i, z) => {
  k.add(LAQUE.noir, turned([[0.031, 0], [0.031, 0.0014], [0.026, 0.0032], [0.019, 0.0042]], [x, y, z], 40), turned([[0.0165, 0.004], [0.0165, 0.0085], [0.0148, 0.0095]], [x, y, z], 36));
  const belly = (t) => 0.0145 + 0.0085 * Math.sin(Math.PI * (0.06 + 0.88 * t)) ** 0.7, ribs = 9, body = [];
  for (let j = 0; j <= ribs * 4; j++) { const t = j / (ribs * 4); body.push([belly(t) + 0.0006 * Math.cos(t * ribs * Math.PI * 2), 0.0095 + 0.0475 * t]); }
  k.add('glow#ff9a4a:2', turned(body, [x, y, z], 40, 0));
  for (let j = 0; j <= ribs; j++) { const t = j / ribs; k.add(LAQUE.miel, hoop(x, y, z + 0.0095 + 0.0475 * t, belly(t) + 0.0008, 0.0008, 'z', { n: 40, sides: 7 })); }
  k.add(LAQUE.rouge, turned([[0.0236, 0.0285], [0.0243, 0.0292], [0.0243, 0.0362], [0.0236, 0.0369]], [x, y, z], 44));
  k.add(LAQUE.noir, turned([[0.0152, 0.0565], [0.0168, 0.0575], [0.0168, 0.061], [0.0115, 0.0635], [0, 0.064]], [x, y, z], 36));
  k.add('brass', hoop(x, y, z + 0.0685, 0.0045, 0.0011, 'y', { n: 22 }));
  void i;
};

export function parts(k) {
  mountain(k);
  gate(k);
  gauge(k);
  stage(k);
}

/** Le Fuji : trois lames de bois laqué l'une devant l'autre, neige en langues. */
function mountain(k) {
  const { x, y, z } = PEAK, H = 0.071, W = 0.0605;
  const flank = (s, w, h) => { const o = []; for (let i = 0; i <= 40; i++) { const u = -1 + i / 20, a = Math.abs(u); o.push([x + s + u * w, z + h * Math.max(0, (1 - a) ** 1.55 * 1.02 + (a < 0.07 ? -0.02 : 0))]); } return o; };
  k.add(LAQUE.clair, standing([...flank(0, W, H * 0.62), [x, z - 0.001]].slice(0, -1), y + 0.0085, 0.003, { bevel: 0.0008 }));
  k.add(LAQUE.prusse, standing(flank(0, W, H), y + 0.0035, 0.005, { bevel: 0.001 }));
  // La neige suit le sommet et descend en langues.
  const top = flank(0, W, H).filter(([, h]) => h > z + H * 0.36), snow = [...top.map(([a, h]) => [a, h + 0.0006])], [r, l] = [top.at(-1)[0], top[0][0]];
  for (let i = 0; i <= 13; i++) { const u = r + ((l - r) * i) / 13; snow.push([u, z + H * (i % 2 ? 0.3 + 0.1 * ((i * 0.37) % 1) : 0.52 + 0.08 * ((i * 0.61) % 1))]); }
  k.add(LAQUE.ecume, standing(snow, y + 0.0012, 0.0032, { bevel: 0.0008 }));
  for (const [u, h] of [[-0.034, 0.011], [-0.024, 0.017], [0.026, 0.016], [0.037, 0.01]]) k.add(LAQUE.bleu, tube([[x + u, y + 0.0032, z + 0.002], [x + u * 0.86, y + 0.0032, z + h]], (t) => 0.0014 * (1 - 0.6 * t), { sides: 7 }));
}
/** Portique de laque rouge, à l'entrée du chenal du moulin. */
function gate(k) {
  const a = X(0.1665), b = X(0.218), y = 0.6455, m = (a + b) / 2;
  for (const x of [a, b]) k.add(LAQUE.rouge, cyl(x, y, 0.0275, 0.003, 0.0026, 0.055, { n: 20 })), k.add(LAQUE.noir, turned([[0.0042, 0], [0.0042, 0.005], [0.0033, 0.006]], [x, y, 0], 20));
  k.add(LAQUE.rouge, box(a - 0.0025, y - 0.0016, 0.0455, b + 0.0025, y + 0.0016, 0.049), box(m - 0.0018, y - 0.0014, 0.049, m + 0.0018, y + 0.0014, 0.0555));
  const roof = (h, t, w) => standing([...Array.from({ length: 13 }, (_, i) => { const u = -1 + i / 6; return [m + u * w, h + t + 0.004 * u * u]; }), ...Array.from({ length: 13 }, (_, i) => { const u = 1 - i / 6; return [m + u * (w - 0.0016), h + 0.0036 * u * u]; })], y - 0.0028, 0.0056, { bevel: 0.0007 });
  k.add(LAQUE.rouge, roof(0.0552, 0.003, 0.0325)); k.add(LAQUE.noir, roof(0.0585, 0.0026, 0.0345));
}
/** L'échelle de marée : un mât gradué ; son flotteur est posé par le jeu. */
function gauge(k) {
  const { x, y } = GAUGE;
  k.add(LAQUE.noir, turned([[0.0085, 0], [0.0085, 0.003], [0.005, 0.005]], [x, y, 0], 28));
  k.add(LAQUE.ecume, box(x - 0.0042, y - 0.0016, 0.004, x + 0.0042, y + 0.0016, 0.049));
  for (let i = 0; i < 8; i++) k.add(i % 2 ? LAQUE.prusse : LAQUE.rouge, box(x - 0.0043, y - 0.0019, 0.0068 + i * 0.0051, x + (i % 2 ? 0 : 0.0043), y - 0.0014, 0.0093 + i * 0.0051));
  k.add(LAQUE.rouge, ball3(x, y, 0.0512, 0.0032, { n: 18 }));
}
/** Scène du fond : le castelet de bois laqué où passent les lames de mer. */
function stage(k) {
  const L = LEFT + 0.003, R = LANE.right - 0.003;
  k.add(LAQUE.noir, plate([[L, 1.236], [R, 1.236], [R, 1.43], [L, 1.43]], 0.034, 0.005, { bevel: 0.0012 }));
  k.add(LAQUE.rouge, box(L, 1.232, 0.036, R, 1.24, 0.0475));
  k.add('brass', tube([[L, 1.2312, 0.0475], [R, 1.2312, 0.0475]], 0.0012, { sides: 9 }));
  for (const x of [L + 0.004, R - 0.004]) k.add(LAQUE.rouge, box(x - 0.004, 1.408, 0.036, x + 0.004, 1.43, 0.29));
  k.add(LAQUE.rouge, box(L, 1.41, 0.277, R, 1.43, 0.29));
  // Coulisses : deux rochers de laque sombre, d'où sortent les vagues.
  for (const m of [-1, 1]) {
    const x0 = m < 0 ? L : R, e = (u, h) => [x0 - m * u, h], P = [e(0, 0.0395), e(0.052, 0.0395), e(0.05, 0.055), e(0.043, 0.066), e(0.044, 0.078), e(0.035, 0.09), e(0.031, 0.104), e(0.019, 0.112), e(0.012, 0.126), e(0, 0.131)];
    k.add(LAQUE.prusse, standing(m < 0 ? P : P.reverse(), 1.2425, 0.006, { bevel: 0.0012 }));
    for (const [u, h, r] of [[0.047, 0.057, 0.0045], [0.04, 0.071, 0.005], [0.033, 0.091, 0.0045], [0.017, 0.112, 0.005]]) k.add(LAQUE.ecume, ball3(x0 - m * u, 1.2415, h, r, { sy: 0.45, n: 16 }), ball3(x0 - m * (u - 0.006), 1.2415, h + 0.0035, r * 0.75, { sy: 0.45, n: 14 }));
  }
}
