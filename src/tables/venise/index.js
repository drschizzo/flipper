// Carnaval de Venise : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.1, 0.46, 0.25], look: [AXIS + 0.01, 0.88, 0.07], fov: 44 },
  { eye: [AXIS + 0.05, 0.66, 0.27], look: [AXIS - 0.01, 1.02, 0.09], fov: 47 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'etoile';
export const paper = { paper: '#f2e8cf', ink: '#1a1412', accent: '#8e1626' };
export const plates = { gold: '#ecc878', won: ['#0f6a5e', '#04241f'], empty: ['#12453f', '#051a18'] };
