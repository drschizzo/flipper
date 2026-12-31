// La Tour de Babel : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.04, 0.46, 0.27], look: [AXIS - 0.03, 0.9, 0.075], fov: 45 },
  { eye: [AXIS + 0.12, 0.6, 0.25], look: [AXIS - 0.03, 0.93, 0.07], fov: 47 },
];
export const TOP = [[0.03, 1.4, 0.25], [0.56, 1.4, 0.25]];
export const motif = 'spirale';
export const paper = { paper: '#f1e4c3', ink: '#33200f', accent: '#9c3322' };
export const plates = { gold: '#f0d9a6', won: ['#a8583c', '#42180e'], empty: ['#4f8079', '#17302e'] };
