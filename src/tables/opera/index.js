// Le Fantôme de l'Opéra : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { figures } from './figures.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.03, 0.4, 0.3], look: [AXIS + 0.01, 0.88, 0.1], fov: 46 },
  { eye: [AXIS - 0.2, 0.5, 0.2], look: [AXIS + 0.04, 0.88, 0.08], fov: 48 },
];
export const TOP = [[0.03, 1.4, 0.25], [0.56, 1.4, 0.25]];
export const motif = 'etoile';
export const paper = { paper: '#f2e6cc', ink: '#2c0a10', accent: '#8e1420' };
export const plates = { gold: '#e9c27a', won: ['#8a1626', '#2c060c'], empty: ['#4a1218', '#180507'] };
