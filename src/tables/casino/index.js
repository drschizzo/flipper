// Rien ne va plus : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face, dropFace } from './live.js';
export { figures } from './figures.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS + 0.03, 0.42, 0.32], look: [AXIS - 0.05, 0.93, 0.07], fov: 46 },
  { eye: [AXIS + 0.2, 0.55, 0.22], look: [AXIS - 0.06, 0.95, 0.06], fov: 48 },
];
export const TOP = [[0.03, 1.4, 0.25], [0.56, 1.4, 0.25]];
export const motif = 'etoile';
export const paper = { paper: '#f3ead2', ink: '#12281f', accent: '#8c1a1c' };
export const plates = { gold: '#ecc987', won: ['#1f5a3e', '#082016'], empty: ['#2b3f32', '#0d1712'] };
