// Le Voyage dans la Lune : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.09, 0.5, 0.24], look: [AXIS + 0.01, 0.9, 0.07], fov: 44 },
  { eye: [AXIS + 0.04, 0.7, 0.2], look: [AXIS, 1.05, 0.08], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.27], [0.56, 1.4, 0.27]];
export const motif = 'etoile';
export const paper = { paper: '#f3e6c4', ink: '#1d1711', accent: '#8e2f48' };
export const plates = { gold: '#e6bd68', won: ['#8e2f48', '#2c0d17'], empty: ['#4a3c2c', '#191410'] };
