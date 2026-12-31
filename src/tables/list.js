// Les tables du salon. `rang` : 1 simple, 2 plus riche, 3 retorse ; `scene` : ce que l'afficheur joue quand on y tombe.
import { circle } from '../career.js';
export const TABLES = [
  { id: 'foire', rang: 1, scene: 'huit', title: 'Minuit à la foire', sub: 'Grande Fête foraine · 1931', text: 'La grande roue emporte votre bille, la tour la rend en spirale.' },
  { id: 'automate', rang: 2, scene: 'rouages', title: 'Le Grand Automate', sub: 'Palais de l’Horlogerie · 1889', text: 'Un balancier garde son cœur, un étage à batteurs remonte le temps.' },
  { id: 'leviathan', rang: 2, scene: 'plongee', title: 'Le Léviathan', sub: 'Compagnie des Abysses · 1900', text: 'Un kraken de cuivre, un second plateau sous un hublot, un sous-marin à charger.' },
  { id: 'volcan', rang: 3, scene: 'volcan', title: 'Le Temple du Volcan', sub: 'Expédition perdue · 1936', text: 'Un pont-levis, une idole affamée, un cratère qui garde vos billes… un temps.' },
  { id: 'titan', rang: 3, scene: 'fusee', title: 'Cap sur Titan', sub: 'Astronautique populaire · 1957', text: 'Un trou noir avale les billes, une fusée les renvoie à la verticale.' },
  { id: 'etoiles', rang: 1, scene: 'ciel', title: 'La Nuit étoilée', sub: 'Saint-Rémy · juin 1889', text: 'Trois tourbillons de ciel font tourner la bille, onze étoiles s’allument, la lune l’avale.' },
  { id: 'vague', rang: 2, scene: 'vague', title: 'La Grande Vague', sub: 'Au large de Kanagawa · 1831', text: 'Une lame se dresse, se referme sur la bille et la jette par-dessus les barques.' },
  { id: 'delices', rang: 3, scene: 'jardin', title: 'Le Jardin des délices', sub: 'Bois-le-Duc · vers 1500', text: 'Un triptyque dont les volets se ferment : l’Éden à gauche, l’enfer à droite, l’homme-arbre au fond.' },
  { id: 'opera', rang: 2, scene: 'lustre', title: 'Le Fantôme de l’Opéra', sub: 'Palais Garnier · 1881', text: 'Un orgue à jouer, un rideau à lever, des trappes, et un lustre qui finira par tomber.' },
  { id: 'terrier', rang: 1, scene: 'chat', title: 'Le Terrier du lapin', sub: 'Un après-midi d’or · 1865', text: 'Des tasses qui tournent, une reine qui coupe les têtes, un chat dont il ne reste que le sourire.' },
  { id: 'foudre', rang: 3, scene: 'eclair', title: 'La Créature', sub: 'Laboratoire du docteur F. · 1818', text: 'Chargez les bobines, hissez la table d’opération dans l’orage, et tirez la foudre sur la bille.' },
  { id: 'noir', rang: 2, scene: 'ruelle', title: 'Quai numéro 13', sub: 'Film noir · 1947', text: 'Une porte à tambour, un coffre à combinaison, un projecteur qui vous cherche dans la nuit.' },
  { id: 'neon', rang: 3, scene: 'pluie', title: 'Pluie de néons', sub: 'Mégapole, niveau 0 · 2099', text: 'Un ascenseur vers les toits, des taxis volants, une ville entière à pirater.' },
  { id: 'pixel', rang: 1, scene: 'envahisseurs', title: 'Une pièce de plus', sub: 'Salle d’arcade · 1982', text: 'Un mur de briques à démolir, des envahisseurs qui descendent, un serpent qui grandit.' },
  { id: 'venise', rang: 2, scene: 'gondole', title: 'Carnaval de Venise', sub: 'Sérénissime · 1757', text: 'Une gondole embarque la bille, le Rialto passe par-dessus, et l’eau monte.' },
  { id: 'quichotte', rang: 1, scene: 'moulin', title: 'Don Quichotte', sub: 'Plaines de la Manche · 1605', text: 'Des moulins dont les ailes cueillent la bille, une lance à charger, et des géants partout.' },
  { id: 'melies', rang: 1, scene: 'obus', title: 'Le Voyage dans la Lune', sub: 'Studio de Montreuil · 1902', text: 'Chargez l’obus, pointez le canon, et visez l’œil : le décor de toile change à chaque tableau.' },
  { id: 'calavera', rang: 1, scene: 'crane', title: 'La Fête des morts', sub: 'Oaxaca · 2 novembre 1910', text: 'Un autel à garnir, des squelettes musiciens à réveiller, un pont de pétales vers l’autre monde.' },
  { id: 'casino', rang: 1, scene: 'roulette', title: 'Rien ne va plus', sub: 'Monte-Carlo · 1913', text: 'La bille tombe dans une vraie roulette, le sabot distribue, et la banque peut sauter.' },
  { id: 'orient', rang: 2, scene: 'locomotive', title: 'Le Rapide d’Orient', sub: 'Paris – Constantinople · 1889', text: 'Un train fait le tour de la table : chargez ses wagons, changez l’aiguille, arrivez à l’heure.' },
  { id: 'yaga', rang: 2, scene: 'isba', title: 'Baba Yaga', sub: 'Forêt profonde · il était une fois', text: 'Une isba sur pattes de poule qui se tourne, se lève et s’assoit sur la bille.' },
  { id: 'nuits', rang: 2, scene: 'lampe', title: 'Les Mille et Une Nuits', sub: 'Bagdad · la 1001e nuit', text: 'Un tapis volant à piloter, une caverne qui n’obéit qu’au mot juste, un génie à trois vœux.' },
  { id: 'babel', rang: 3, scene: 'tour', title: 'La Tour de Babel', sub: 'Anvers · 1563', text: 'Une tour que chaque tir élève d’un étage ; la bille en gravit la spirale, jusqu’à ce qu’elle s’écroule.' },
  { id: 'pharaon', rang: 3, scene: 'scarabee', title: 'Le Tombeau scellé', sub: 'Vallée des Rois · 1922', text: 'Du sable à vider, des dalles qui cèdent, une balance qui pèse votre bille contre une plume.' },
  { id: 'dessau', rang: 3, scene: 'formes', title: 'Point, ligne, plan', sub: 'Un tableau de Kandinsky · 1926', text: 'Un tableau abstrait qui se joue : le cercle roule, l’arc balance, le triangle bascule, et tout sonne.' },
];
/** Le Comptoir ouvre toute Descente, et n'existe que là. */
export const COUNTER = { id: 'comptoir', scene: 'zinc', title: 'Le Comptoir', sub: 'Café de la Gare · 1962' };
export const OPENABLE = TABLES.map((t) => t.id);
const byId = (id) => (id === COUNTER.id ? COUNTER : TABLES.find((t) => t.id === id));
/** La première route : celle des cinq tables d'origine. */
export const DESCENT = ['comptoir', 'foire', 'automate', 'leviathan', 'volcan', 'titan'].map(byId);
export const DEPTH = 5, SHORT = 2, LONG = 8; // tables sous le Comptoir : au tirage ; composée à la main, de 2 à 8
const PLANS = { 1: [1, 1, 1, 1, 1], 2: [1, 1, 1, 2, 2], 3: [1, 1, 2, 2, 3] };
/**
 * L'itinéraire d'une Descente : cinq tables, de la plus simple à la plus retorse, dont trois à conquérir tant qu'il en reste. La première
 * est toujours une table simple à conquérir : personne n'est jamais bloqué. `won(id)` : conquise ; `free(id)` : jouable, donc tirable hors
 * de son cercle ; `must` : tables qui doivent y être (celle qui vous a battu, une leçon) ; `avoid` : celle qui cède sa place.
 */
export function route({ won = () => true, free = () => false, must = [], avoid = null, random = Math.random } = {}) {
  const mix = (list) => list.map((t) => [random(), t]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  const ring = circle(TABLES.filter((t) => won(t.id)).length), picked = must.map(byId).filter((t) => t && t !== COUNTER);
  const pool = mix(TABLES.filter((t) => !picked.includes(t) && t.id !== avoid && (t.rang <= ring || won(t.id) || free(t.id))));
  const fresh = pool.filter((t) => !won(t.id)), known = pool.filter((t) => won(t.id)), pull = (list, test) => { const i = list.findIndex(test); return i < 0 ? null : list.splice(i, 1)[0]; };
  const easy = (t) => t.rang === 1 && !won(t.id), head = picked.find(easy) ?? pull(fresh, easy);
  if (head && !picked.includes(head)) picked.push(head);
  const plan = [...PLANS[Math.max(ring, ...pool.map((t) => t.rang))]];
  for (const t of picked) { const i = plan.indexOf(t.rang); plan.splice(i < 0 ? 0 : i, 1); }
  let news = 3 - picked.filter((t) => !won(t.id)).length;
  while (plan.length) {
    const forced = Math.min(news, fresh.length) >= plan.length, rang = plan.pop(), same = (t) => t.rang === rang, any = () => true;
    const t = (forced && (pull(fresh, same) || pull(fresh, any))) || (news > 0 && pull(fresh, same)) || pull(known, same) || (news > 0 && pull(fresh, any)) || pull(known, any) || pull(fresh, same) || pull(fresh, any);
    if (!won(t.id)) news--;
    picked.push(t);
  }
  return [COUNTER, ...picked.slice(0, DEPTH).sort((a, b) => (b === head) - (a === head) || a.rang - b.rang)];
}
/** Composer : des tables ouvertes, et une seule rencontrée mais pas conquise, toujours tout en bas. Enfile `id`, ou la retire. */
export function thread(chain, id, { open, met }) {
  if (chain.includes(id)) return chain.filter((q) => q !== id);
  const base = chain.filter(open), prey = chain.find((q) => !open(q));
  if (open(id)) return chain.length >= LONG ? chain : [...base, id, ...(prey ? [prey] : [])];
  return met(id) && base.length < LONG ? [...base, id] : chain;
}
/** Peut-on partir ? Deux tables ouvertes au moins : la proie se mérite. */
export const ready = (chain, open) => chain.filter(open).length >= SHORT;
/** Un itinéraire composé au hasard dans ces règles : quatre tables ouvertes au plus, puis une proie. */
export function deal({ open, met, random = Math.random }) {
  const mix = OPENABLE.map((id) => [random(), id]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), prey = mix.find((id) => met(id) && !open(id));
  return [...mix.filter(open).slice(0, DEPTH - (prey ? 1 : 0)).sort((a, b) => byId(a).rang - byId(b).rang), ...(prey ? [prey] : [])];
}
/** L'itinéraire composé par le joueur, dans l'ordre qu'il veut (`?route=foire,opera…`) ; null s'il ne tient pas debout, ou contourne les gardiens. */
export function readRoute(text, { open = () => true, met = () => true } = {}) {
  const list = [...new Set((text ?? '').split(','))].map(byId).filter((t) => t && t !== COUNTER);
  const fair = ready(list.map((t) => t.id), open) && list.every((t, i) => open(t.id) || (i === list.length - 1 && met(t.id)));
  return fair && list.length <= LONG ? [COUNTER, ...list] : null;
}
