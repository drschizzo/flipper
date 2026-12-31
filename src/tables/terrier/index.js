// Le Terrier du lapin : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export { figures } from './figures.js';
export const VIEWS = [
  { eye: [AXIS - 0.13, 0.36, 0.27], look: [AXIS - 0.02, 0.87, 0.09], fov: 46 },
  { eye: [AXIS + 0.17, 0.5, 0.24], look: [AXIS - 0.04, 0.92, 0.09], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.25], [0.56, 1.4, 0.25]];
export const motif = 'spirale';
export const paper = { paper: '#f2e6c8', ink: '#2b2118', accent: '#a8242e' };
export const plates = { gold: '#f0dca0', won: ['#3f7a46', '#12301a'], empty: ['#2f5236', '#0f2214'] };
