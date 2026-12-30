// Le Grand Automate : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics } from './art.js';
export { live, face, dropFace } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.12, 0.4, 0.27], look: [AXIS - 0.03, 0.88, 0.09], fov: 45 },
  { eye: [AXIS + 0.17, 0.4, 0.2], look: [AXIS - 0.04, 0.86, 0.09], fov: 46 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'rouage';
export const font = 'Didot, "Bodoni 72", Georgia, serif';
export const paper = { paper: '#efe4c4', ink: '#12241e', accent: '#0d5a46' };
