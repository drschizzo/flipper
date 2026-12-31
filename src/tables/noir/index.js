// Quai numéro 13 : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS + 0.02, 0.45, 0.25], look: [AXIS - 0.005, 0.86, 0.045], fov: 46 },
  { eye: [AXIS - 0.02, 0.72, 0.31], look: [AXIS + 0.01, 1.2, 0.07], fov: 50 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'aucun';
export const paper = { paper: '#e6e8ec', ink: '#101114', accent: '#b3121c' };
export const plates = { gold: '#d9dde2', won: ['#3c4046', '#121418'], empty: ['#2a2d32', '#0d0e11'] };
