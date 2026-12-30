// Le Léviathan : tout ce que le jeu demande à une table.
export * from './look.js';
export { art } from './art.js';
export { dropFace, live } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
import { AXIS } from '../../kit/cabinet.js';
/** Quand la dernière bille en jeu est dans les Abysses, la caméra se penche sur le hublot. */
export const PEEK = { eye: [AXIS, -0.07, 0.42], look: [AXIS, 0.445, -0.05], fov: 31, when: (game) => { const l = game.playing; return l.length > 0 && l.every((q) => q.deep || (q.held && q.held.deep)); } };
export const VIEWS = [
  { eye: [AXIS - 0.17, 0.3, 0.27], look: [AXIS + 0.03, 0.82, 0.05], fov: 46 },
  { eye: [AXIS + 0.16, 0.38, 0.17], look: [AXIS - 0.03, 0.84, 0.07], fov: 44 },
];
export const TOP = [[0.02, 1.33, 0.2], [0.45, 1.335, 0.282]];
export const motif = 'spirale';
