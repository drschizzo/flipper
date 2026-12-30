// Le Comptoir : afficheur, cartes et musique (une java d'accordéon).
import { COLS, D, M, ROWS, W, circle, dot, poly } from '../../dmd.js';
import { calme, java } from './air.js';
import { songs as below } from '../foire/show.js';

export const SCENES = {
  verre: (g, t) => { poly(g, [[66, 3], [94, 3], [89, 30], [71, 30]], null, M); g.strokeStyle = M; g.beginPath(); g.moveTo(66, 3); g.lineTo(71, 30); g.stroke(); const y = 9 + Math.sin(t * 3); g.fillStyle = D; g.beginPath(); g.moveTo(67.5, y); g.lineTo(92.5, y); g.lineTo(88.5, 29); g.lineTo(71.5, 29); g.fill(); for (let i = 0; i < 9; i++) { const u = (t * 0.6 + i * 0.37) % 1; circle(g, 74 + ((i * 7) % 13), 28 - 19 * u, 1.2, W); } },
  chute: (g, t) => { for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i / 7) % 1; circle(g, 80, 16, 3 + 90 * u * u, u > 0.5 ? D : M); } dot(g, 80, 16, 3.2, W); },
  zinc: (g, t) => { g.fillStyle = D; g.fillRect(0, 26, COLS, 2); for (let i = 0; i < 5; i++) { const x = 18 + i * 31; g.fillStyle = M; g.fillRect(x - 6, 18, 12, 8); g.fillRect(x + 6, 20, 3, 4); for (let k = 0; k < 3; k++) { g.fillStyle = D; g.fillRect(x - 3 + k * 3 + Math.round(1.5 * Math.sin(t * 3 + k + i)), 14 - ((t * 5 + k * 3) % 10), 1.5, 3); } } void ROWS; },
};
export const attract = [['LE COMPTOIR', 'UN FLIPPER DE CAFÉ…'], ['TROIS CIBLES ORANGE', 'OUVRENT LA FENÊTRE']];
export const cards = [
  ['LE COMPTOIR', 'Touchez les trois cibles orange.', 'Chacune retire une lame', 'de la fenêtre.', '', 'Bonne chance !'],
  ['LA MAISON OFFRE', 'Trois billes par partie.', 'Une lame retirée', 'ne revient pas.', 'Et quand c’est ouvert…', 'laissez-vous tomber.'],
];
export const songs = {
  calme,
  // Fenêtre ouverte : l'accordéon se tait, et la valse d'en bas monte comme d'une boîte à musique.
  ouvert: { ...below.calme, lead: 'bell', up: 12, air: 0.9, comp: 0, bass: 0, drum: 0 },
  multi: { ...java, speed: 440, second: 'bell', secondUp: 12, air: 0.62, comp: 0.42, bass: 0.75, drum: 0.6, kick: [0], up: 2 },
};
