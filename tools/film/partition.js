// Le film : ce que l'on voit, dans quel ordre, et combien de temps. Ce sont les parties qui commandent : chaque table dure ce que dure
// la prise (prises.js), jouée par la vraie physique à sa vraie vitesse. La musique, elle, garde un tempo tranquille et se règle sur la durée du film.
// Rien d'autre que des nombres : la recherche des prises, l'image et le son lisent ce fichier.
import TAKES from './prises.js';

/** Les tables où l'on joue. `dedans` : on entre dans l'objet vedette ; `envers` : la chute traverse la machine. */
export const PLAYED = [['comptoir'], ['vague'], ['foire', { dedans: true }], ['leviathan'], ['etoiles', { envers: true }], ['opera', { dedans: true }], ['casino']];
/** Puis une seule longue chute, à vitesse constante, à travers toutes les autres. */
export const GLIDED = ['neon', 'calavera', 'titan', 'yaga', 'foudre', 'quichotte', 'volcan', 'pixel', 'melies', 'terrier', 'noir', 'nuits', 'dessau', 'venise', 'orient', 'delices', 'automate', 'babel', 'pharaon'];
export const FALL = 1.5, GLIDE = 0.85, LAST = 1.8; // (s) tomber d'une table jouée ; traverser une fenêtre en chute libre ; la dernière, qui ramène au Comptoir
export const ENTER = 1.15, LEAVE = 1.35; // (s) entrer dans un objet, en ressortir : comme dans le jeu

let clock = 0;
/** Par table : t0, la bille arrive ; t1, elle passe la fenêtre ; t2, elle arrive sur la suivante. `dedans` : entrée, dedans, sortie, retour. */
export const STAGES = [...PLAYED, ...GLIDED.map((id) => [id, { glide: true }])].map(([id, { dedans = false, envers = false, glide = false } = {}], i, all) => {
  const t0 = clock, take = glide ? null : TAKES.plays[id] ?? { secs: 5, door: 2 }, stay = dedans ? TAKES.stays[id] ?? 5 : 0, d = dedans ? [0, ENTER, ENTER + stay, ENTER + stay + LEAVE].map((s) => t0 + take.door + s) : null;
  const t1 = t0 + (take?.secs ?? 0) + (d ? d[3] - d[0] : 0), t2 = (clock = t1 + (i === all.length - 1 ? LAST : glide ? GLIDE : envers ? TAKES.cross ?? 9 : FALL));
  return { id, t0, t1, t2, glide, envers, dedans: d };
});
export const END = Math.round(clock * 60) / 60; // durée du film (s)
STAGES.at(-1).t2 = END;
/** Temps de la table `q` à l'instant `t` du film : le même, sauf qu'elle attend pendant que l'on est dans son objet. */
export const local = (q, t) => (!q.dedans || t <= q.dedans[0] ? t : Math.max(q.dedans[0], t - q.dedans[3] + q.dedans[0])) - q.t0;
/** L'instant du film où la table `q` en est à `s`. */
export const shown = (q, s) => q.t0 + s + (q.dedans && s > q.dedans[0] - q.t0 ? q.dedans[3] - q.dedans[0] : 0);

// Un temps = une noire, toutes égales : autant de mesures entières qu'il en faut pour rester près de 112 à la minute.
const TAIL = 4.25;
export const BEATS = 8 * Math.round((((END - TAIL) * 112) / 60 - 4) / 8) + 4;
export const time = (b) => (b * (END - TAIL)) / BEATS;

// Le thème, en demi-tons au-dessus de la tonique ; [demi-tons, durée en croches], et un accord par mesure de deux noires
const A = [[0, 4], [2, 1], [5, 1], [4, 1], [2, 1], [7, 2], [7, 2], [7, 1], [9, 1], [4, 1], [5, 1]];
const B = [[2, 2], [2, 2], [2, 1], [5, 1], [4, 1], [2, 1], [0, 1], [12, 1], [11, 1], [9, 1], [7, 1], [5, 1], [4, 1], [2, 1]];
const C = [[2, 2], [2, 2], [2, 1], [5, 1], [4, 1], [2, 1], [0, 1], [7, 1], [2, 1], [4, 1], [0, 4]];
const RUN = [[7, 1], [9, 1], [11, 1], [12, 1], [14, 1], [16, 1], [17, 1], [19, 1]];
const I = [0, 4, 7], V7 = [7, 11, 14, 17];
/** [air, accords, tonique au-dessus de si] : le ton monte un peu, à mesure que l'on tombe. */
export const PHRASES = [...Array.from({ length: (BEATS - 4) / 8 }, (_, i, all = (BEATS - 4) / 8) => [[A, B, A, C][i % 4], 3 + 2 * Math.floor((3 * i) / all)]), [RUN, 7]].map(([air, key]) => [air, air === A ? [I, V7, I, I] : air === B ? [V7, V7, I, V7] : air === C ? [V7, V7, I, I] : [V7, V7], key]);
export const MELODY = [];
for (let i = 0, b = 0; i < PHRASES.length; i++) for (const [n, d] of PHRASES[i][0]) { MELODY.push({ b, n: n + PHRASES[i][2], d: d / 2, phrase: i }); b += d / 2; }
/** Accord entendu à la noire `b`, en demi-tons au-dessus de si. */
export const chord = (b) => { const [, l, key] = PHRASES[Math.min(PHRASES.length - 1, Math.floor(b / 8))]; return l[Math.floor((b % 8) / 2) % l.length].map((n) => n + key); };
