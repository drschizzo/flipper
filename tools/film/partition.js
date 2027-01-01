// Le film : la partition (Offenbach, « Galop infernal » d'Orphée aux Enfers), le tempo qui s'emballe, et l'heure de chaque table.
// Un temps = une noire. Rien d'autre que des nombres : la recherche des trajectoires, l'image et le son lisent ce fichier.
export const BEATS = 100, END = 36, FROM = 126, TO = 300; // noires avant l'accord final, durée du film (s), tempo
const K = Math.log(TO / FROM) / BEATS;
/** Instant (s) de la noire `b`. */
export const time = (b) => (b <= BEATS ? (60 / FROM / K) * (1 - Math.exp(-K * b)) : time(BEATS) + (b - BEATS) * (60 / TO));

/** [table, noires passées dessus, dont la chute vers la suivante] */
export const ROUTE = [
  ['comptoir', 8, 2], ['etoiles', 8, 1.75], ['neon', 8, 1.75], ['foire', 8, 1.75], ['calavera', 8, 1.75], ['vague', 8, 1.75],
  ['titan', 4, 1.5], ['opera', 4, 1.5], ['yaga', 4, 1.5], ['casino', 4, 1.5], ['foudre', 4, 1.5], ['quichotte', 4, 1.5], ['pixel', 4, 1.5], ['volcan', 4, 1.5],
  ['dessau', 2, 1], ['noir', 2, 1], ['terrier', 2, 1], ['nuits', 2, 1], ['orient', 2, 1], ['leviathan', 2, 1], ['melies', 2, 1], ['venise', 2, 1],
  ['delices', 1, 1], ['automate', 1, 1], ['babel', 1, 1], ['pharaon', 1, 1],
];
/** Par table : noire d'arrivée, noire de départ. La dernière tombe dans la première, en `CODA` secondes. */
export const STAGES = ROUTE.map(([id, n, fall], i) => { const at = ROUTE.slice(0, i).reduce((a, q) => a + q[1], 0); return { id, at, leave: at + n - fall, next: at + n }; });

// Le thème, en demi-tons au-dessus de la tonique ; [demi-tons, durée en croches], et un accord par mesure de deux noires
const A = [[0, 4], [2, 1], [5, 1], [4, 1], [2, 1], [7, 2], [7, 2], [7, 1], [9, 1], [4, 1], [5, 1]];
const B = [[2, 2], [2, 2], [2, 1], [5, 1], [4, 1], [2, 1], [0, 1], [12, 1], [11, 1], [9, 1], [7, 1], [5, 1], [4, 1], [2, 1]];
const C = [[2, 2], [2, 2], [2, 1], [5, 1], [4, 1], [2, 1], [0, 1], [7, 1], [2, 1], [4, 1], [0, 4]];
const RUN = [[7, 1], [9, 1], [11, 1], [12, 1], [14, 1], [16, 1], [17, 1], [19, 1]];
const I = [0, 4, 7], V7 = [7, 11, 14, 17];
/** [air, accords, tonique au-dessus de si] : le ton monte à mesure que l'on tombe. */
export const PHRASES = [[A, [I, V7, I, I], 3], [B, [V7, V7, I, V7], 3], [A, [I, V7, I, I], 3], [C, [V7, V7, I, I], 3], [A, [I, V7, I, I], 4], [B, [V7, V7, I, V7], 4], [A, [I, V7, I, I], 5], [C, [V7, V7, I, I], 5], [A, [I, V7, I, I], 6], [B, [V7, V7, I, V7], 6], [A, [I, V7, I, I], 8], [C, [V7, V7, I, I], 8], [RUN, [V7, V7], 8]];
export const MELODY = [];
for (let i = 0, b = 0; i < PHRASES.length; i++) for (const [n, d] of PHRASES[i][0]) { MELODY.push({ b, n: n + PHRASES[i][2], d: d / 2, phrase: i }); b += d / 2; }
/** Accord entendu à la noire `b`, en demi-tons au-dessus de si. */
export const chord = (b) => { const [, l, key] = PHRASES[Math.min(PHRASES.length - 1, Math.floor(b / 8))]; return l[Math.floor((b % 8) / 2) % l.length].map((n) => n + key); };
