// Le Temple du Volcan : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS + 0.1, 0.42, 0.26], look: [AXIS - 0.05, 0.9, 0.09], fov: 45 },
  { eye: [AXIS - 0.05, 0.6, 0.29], look: [AXIS - 0.05, 0.98, 0.09], fov: 48 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'greque';
export const paper = { paper: '#ecdcb0', ink: '#2a180c', accent: '#a03418' };
