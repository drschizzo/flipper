// Le Rapide d'Orient : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { figures } from './figures.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.02, 0.4, 0.27], look: [AXIS + 0.01, 0.84, 0.03], fov: 46 },
  { eye: [AXIS - 0.2, 0.52, 0.2], look: [AXIS + 0.05, 0.95, 0.04], fov: 50 },
];
export const TOP = [[0.03, 1.4, 0.25], [0.56, 1.4, 0.25]];
export const motif = 'etoile';
export const paper = { paper: '#efe3c6', ink: '#152238', accent: '#9a2a1e' };
export const plates = { gold: '#ecc987', won: ['#22406e', '#0a1630'], empty: ['#2a3548', '#0b111c'] };
