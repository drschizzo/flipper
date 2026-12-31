// Point, ligne, plan : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.06, 0.44, 0.27], look: [AXIS + 0.0, 0.86, 0.08], fov: 45 },
  { eye: [AXIS + 0.04, 0.72, 0.27], look: [AXIS, 1.13, 0.12], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'orbite';
export const paper = { paper: '#f5efe0', ink: '#16150f', accent: '#cf2a1c' };
export const plates = { gold: '#f6efdc', won: ['#1f4fa0', '#12295c'], empty: ['#2a2820', '#16150f'] };
