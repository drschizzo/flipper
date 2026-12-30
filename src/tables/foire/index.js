// Minuit à la foire : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics } from './art.js';
export { live, dropFace } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.15, 0.34, 0.25], look: [AXIS + 0.02, 0.86, 0.08], fov: 46 },
  { eye: [AXIS + 0.18, 0.42, 0.2], look: [AXIS - 0.06, 0.86, 0.1], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.23], [0.55, 1.4, 0.25]];
export const motif = 'etoile';
export const paper = { paper: '#f1e2ba', ink: '#26153f', accent: '#a91f22' };
