// L'air du Comptoir, à part : la dernière table le joue aussi quand elle s'ouvre sur lui.
import { _ } from '../../music.js';

// Java : six cases par mesure.
const AIR = [
  4, _, 7, _, 12, _, 11, _, 9, _, 7, _, 9, _, 5, _, 9, _, 7, _, _, _, _, _,
  2, _, 5, _, 9, _, 7, _, 5, _, 4, _, 5, 4, 2, _, 4, _, 0, _, _, _, 2, 3,
  4, _, 7, _, 12, _, 14, _, 12, _, 11, _, 9, 11, 12, _, 9, _, 5, _, _, _, 9, 8,
  7, _, 4, _, 12, _, 11, _, 5, _, 2, _, 0, _, _, _, 7, _, 0, _, _, _, _, _,
];
const CHORDS = [[0, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [2, 'm'], [-5, 'M'], [-5, 'M'], [0, 'M'], [0, 'M'], [0, 'M'], [5, 'M'], [5, 'M'], [0, 'M'], [-5, 'M'], [0, 'M'], [0, 'M']];
export const java = { tune: AIR, chords: CHORDS, lead: 'reed', compOn: [2, 4], bassOn: { 0: 0 }, kick: [], snare: [], hat: [2, 4], compVoice: 'reed' };
export const calme = { ...java, speed: 350, air: 0.5, comp: 0.26, bass: 0.5, drum: 0.2 };
