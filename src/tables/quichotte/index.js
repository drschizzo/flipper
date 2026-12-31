// Don Quichotte : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.12, 0.42, 0.25], look: [AXIS, 0.86, 0.075], fov: 45 },
  { eye: [AXIS + 0.13, 0.6, 0.27], look: [AXIS - 0.03, 0.96, 0.08], fov: 47 },
];
export const TOP = [[0.03, 1.4, 0.25], [0.56, 1.4, 0.25]];
export const motif = 'rouage';
export const paper = { paper: '#f0e3c4', ink: '#3a2414', accent: '#94271f' };
export const plates = { gold: '#f0d9a0', won: ['#94271f', '#3c0e0a'], empty: ['#2c4f92', '#0f1e3c'] };
