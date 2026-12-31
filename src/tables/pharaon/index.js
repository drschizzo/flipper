// Le Tombeau scellé : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS + 0.02, 0.42, 0.27], look: [AXIS - 0.04, 0.82, 0.08], fov: 46 },
  { eye: [AXIS - 0.06, 0.68, 0.25], look: [AXIS + 0.03, 1.08, 0.09], fov: 48 },
];
export const TOP = [[0.03, 1.4, 0.27], [0.56, 1.4, 0.27]];
export const motif = 'greque';
export const paper = { paper: '#ecd9ad', ink: '#1b1511', accent: '#1d4a86' };
export const plates = { gold: '#e6b450', won: ['#1d4a86', '#0a1a34'], empty: ['#54391f', '#1c120a'] };
