// Pluie de néons : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS + 0.03, 0.42, 0.27], look: [AXIS - 0.005, 0.86, 0.06], fov: 48 },
  { eye: [AXIS + 0.05, 0.74, 0.34], look: [AXIS, 1.22, 0.08], fov: 50 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'aucun';
export const paper = { paper: '#15122b', ink: '#eef2ff', accent: '#ff2a9a' };
export const plates = { gold: '#54e6ff', won: ['#5a1f86', '#140a2c'], empty: ['#241a4a', '#0b0818'] };
