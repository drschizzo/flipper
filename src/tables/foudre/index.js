// La Créature : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export { figures } from './figures.js';
export const VIEWS = [
  { eye: [AXIS - 0.15, 0.4, 0.29], look: [AXIS + 0.01, 0.9, 0.1], fov: 46 },
  { eye: [AXIS + 0.13, 0.52, 0.27], look: [AXIS - 0.02, 0.92, 0.12], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.27], [0.56, 1.4, 0.27]];
export const motif = 'rouage';
export const paper = { paper: '#e9dfc6', ink: '#1a1a26', accent: '#5a2f7a' };
export const plates = { gold: '#e8b07a', won: ['#5a3a92', '#1a0f38'], empty: ['#2c2650', '#0e0c20'] };
