// Les objets du salon et du jeu : de vraies pièces, photographiées par `tools/objets.mjs`. Un millimètre = 4 points.
const NAMES = ['bille', 'butee', 'bague', 'lentille', 'tige', 'ressort', 'platine', 'plaque', 'vis'];
let all = null;
/** Les photos, toutes à la fois ; { nom: image }. */
export const objets = () => (all ??= Promise.all(NAMES.map(async (n) => { const i = new Image(); i.src = `objets/${n}.webp`; await i.decode().catch(() => {}); return [n, i]; })).then(Object.fromEntries));
