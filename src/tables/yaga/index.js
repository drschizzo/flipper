// Baba Yaga : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
/** Les amanites portent leur propre chapeau. */
export const noDomes = true;
export const VIEWS = [
  { eye: [AXIS - 0.05, 0.42, 0.25], look: [AXIS + 0.01, 0.86, 0.06], fov: 46 },
  { eye: [AXIS + 0.05, 0.62, 0.26], look: [AXIS - 0.02, 1.0, 0.08], fov: 49 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'etoile';
export const paper = { paper: '#ece2c8', ink: '#141c1a', accent: '#a8261c' };
export const plates = { gold: '#e2b14c', won: ['#a8261c', '#33100c'], empty: ['#1d3f37', '#0b1716'] };
