// Les tables du salon. `rang` : 1 simple, 2 plus riche, 3 retorse ; `scene` : ce que l'afficheur joue quand on y tombe.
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
/**
 * L'itinéraire d'une Descente : cinq tables, de la plus simple à la plus retorse. Trois au moins qu'on n'a jamais atteintes, s'il en
 * reste ; `must` : tables qui doivent y être (une revanche, une leçon). `random` : 0..1.
 */
export function route({ isOpen = () => true, must = [], random = Math.random } = {}) {
  const mix = (list) => list.map((t) => [random(), t]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  const picked = must.map(byId).filter((t) => t && t !== COUNTER);
  const fresh = mix(TABLES.filter((t) => !isOpen(t.id) && !picked.includes(t))), known = mix(TABLES.filter((t) => isOpen(t.id) && !picked.includes(t)));
  // Une table simple d'abord, une retorse à la fin ; entre les deux, un peu de tout.
  const plan = [1, 1, 2, 2, 3];
  for (const t of picked) { const i = plan.indexOf(t.rang); plan.splice(i < 0 ? 0 : i, 1); }
  let news = 3;
  for (const [i, rang] of [...plan].reverse().entries()) {
    const take = (list) => { const i = list.findIndex((t) => t.rang === rang); return i < 0 ? null : list.splice(i, 1)[0]; };
    const t = (news > 0 && (take(fresh) || (news >= plan.length - i && fresh.shift()))) || take(known) || take(fresh) || known.shift() || fresh.shift();
    if (!isOpen(t.id)) news--;
    picked.push(t);
  }
  return [COUNTER, ...picked.slice(0, DEPTH).sort((a, b) => a.rang - b.rang)];
}
/** L'itinéraire composé par le joueur, dans l'ordre qu'il veut (`?route=foire,opera…`) ; null s'il ne tient pas debout. */
export function readRoute(text) {
  const list = [...new Set((text ?? '').split(','))].map(byId).filter((t) => t && t !== COUNTER);
  return list.length >= SHORT && list.length <= LONG ? [COUNTER, ...list] : null;
}
