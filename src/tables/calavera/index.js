// La Fête des morts : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.06, 0.42, 0.25], look: [AXIS + 0.02, 0.86, 0.06], fov: 46 },
  { eye: [AXIS + 0.06, 0.62, 0.26], look: [AXIS - 0.02, 1.0, 0.08], fov: 49 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'etoile';
export const paper = { paper: '#f6e9cb', ink: '#1c0f14', accent: '#c01560' };
export const plates = { gold: '#ffc552', won: ['#c01560', '#3c0620'], empty: ['#3a1230', '#160612'] };
