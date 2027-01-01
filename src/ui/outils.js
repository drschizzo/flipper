// Petits outils de l'interface : éléments, phrases, couleurs.
export const el = (tag, text = '', cls = '', more = {}) => Object.assign(document.createElement(tag), { textContent: text, className: cls, ...more });
const ORANGE = '#ff9a36';
export let PLASMA = ORANGE; // suit l'afficheur de la table quand elle a le sien (`rails` dans son encre.js)
export const tinge = (color) => { PLASMA = color || ORANGE; document.documentElement.style.setProperty('--plasma', color); };
export const BONE = '#e6dfcf';
const NAMES = /\b(zora|saturne|titan|abysses|loyal|léviathan)\b/g;
/** Les règles crient en capitales, pour l'afficheur ; l'interface parle : « Montez à la grande roue ». */
export function phrase(text) {
  if (/[a-zà-ÿ]{3}/.test(text) || /^\w(-\w)+$/.test(text)) return text;
  const low = text.replaceAll("'", '’').toLowerCase().replace(NAMES, (n) => n[0].toUpperCase() + n.slice(1)).replace(/([.!?…:] |« )(\p{L})/gu, (_, a, b) => (a.startsWith(':') ? a + b : a + b.toUpperCase()));
  return low.replace(/\p{L}/u, (c) => c.toUpperCase());
}
/** Millions lisibles : 1 500 000 → « 1,5 M ». */
export const short = (n) => (n >= 1e6 ? `${String(Math.round(n / 1e4) / 100).replace('.', ',')} M` : n >= 1000 ? `${Math.round(n / 1000)} 000` : String(n));
