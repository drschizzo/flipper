// Le Comptoir : tout ce que le jeu demande à une table.
import { AXIS } from '../../kit/cabinet.js';
export * from './look.js';
export { art, plastics } from './art.js';
export { live, face } from './live.js';
export { Game } from './rules.js';
export { SCENES, attract, cards, songs } from './show.js';
export const VIEWS = [{ eye: [AXIS - 0.15, 0.3, 0.25], look: [AXIS, 0.72, 0.03], fov: 46 }];
export const TOP = [[0.03, 1.42, 0.235], [0.55, 1.42, 0.235]];
export const motif = 'etoile';
export const paper = { paper: '#f7ecd2', ink: '#2a120b', accent: '#b3201b' };
