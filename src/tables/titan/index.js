// Cap sur Titan : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.08, 0.42, 0.27], look: [AXIS + 0.04, 0.9, 0.09], fov: 45 },
  { eye: [AXIS + 0.02, 0.62, 0.3], look: [AXIS + 0.07, 0.98, 0.07], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'orbite';
export const paper = { paper: '#f3ead2', ink: '#12305e', accent: '#d2521a' };
