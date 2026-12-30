// Les tables du salon, dans l'ordre du menu.
export const TABLES = [
  { id: 'leviathan', title: 'Le Léviathan', sub: 'Compagnie des Abysses · 1900', text: 'Un kraken de cuivre, un second plateau sous un hublot, un sous-marin à charger.' },
  { id: 'foire', title: 'Minuit à la foire', sub: 'Grande Fête foraine · 1931', text: 'La grande roue emporte votre bille, la tour la rend en spirale.' },
  { id: 'automate', title: 'Le Grand Automate', sub: 'Palais de l’Horlogerie · 1889', text: 'Un balancier garde son cœur, un étage à batteurs remonte le temps.' },
  { id: 'titan', title: 'Cap sur Titan', sub: 'Astronautique populaire · 1957', text: 'Un trou noir avale les billes, une fusée les renvoie à la verticale.' },
  { id: 'volcan', title: 'Le Temple du Volcan', sub: 'Expédition perdue · 1936', text: 'Un pont-levis, une idole affamée, un cratère qui garde vos billes… un temps.' },
];
/** La descente : les tables emboîtées, de haut en bas ; la dernière contient la première. Le Comptoir n'existe que là. */
export const COUNTER = { id: 'comptoir', title: 'Le Comptoir', sub: 'Café de la Gare · 1962' };
export const OPENABLE = ['foire', 'automate', 'leviathan', 'volcan', 'titan'];
export const DESCENT = [COUNTER, ...OPENABLE.map((id) => TABLES.find((t) => t.id === id))];
