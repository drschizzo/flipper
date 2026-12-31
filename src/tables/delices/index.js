// Le Jardin des délices : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { figures } from './figures.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS + 0.01, 0.42, 0.29], look: [AXIS + 0.02, 0.88, 0.08], fov: 47 },
  { eye: [AXIS - 0.18, 0.52, 0.2], look: [AXIS + 0.06, 0.86, 0.075], fov: 48 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'spirale';
export const paper = { paper: '#efe2c6', ink: '#2a2418', accent: '#a83848' };
export const plates = { gold: '#f0cf98', won: ['#a83a4e', '#30101c'], empty: ['#3c5a3e', '#122016'] };
