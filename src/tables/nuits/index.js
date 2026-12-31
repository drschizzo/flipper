// Les Mille et Une Nuits : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.08, 0.42, 0.24], look: [AXIS + 0.0, 0.82, 0.09], fov: 45 },
  { eye: [AXIS + 0.05, 0.68, 0.29], look: [AXIS - 0.02, 1.04, 0.08], fov: 47 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'etoile';
export const paper = { paper: '#f6e8c6', ink: '#1a1626', accent: '#17357e' };
export const plates = { gold: '#ecc068', won: ['#17508e', '#0a1d44'], empty: ['#122a5c', '#070f28'] };
