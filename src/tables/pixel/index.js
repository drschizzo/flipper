// Une pièce de plus : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics, FONT as font } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { figures } from './figures.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [
  { eye: [AXIS - 0.02, 0.44, 0.24], look: [AXIS, 0.84, 0.06], fov: 44 },
  { eye: [AXIS + 0.02, 0.74, 0.3], look: [AXIS - 0.01, 1.14, 0.08], fov: 48 },
];
export const TOP = [[0.03, 1.4, 0.24], [0.56, 1.4, 0.24]];
export const motif = 'greque';
export const paper = { paper: '#efe9da', ink: '#150b34', accent: '#c4206e' };
export const plates = { gold: '#ffe14d', won: ['#a0217e', '#2c0a3a'], empty: ['#3a1a62', '#120a2a'] };
