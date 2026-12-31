// Les leçons de chaque table : deux tirs isolés, un enchaînement dans la même bille, une mission, puis l'épreuve du gardien.
// `same` : perdre la bille ramène à la première étape ; `mission` : rang dans l'acte ; `boss` : le gardien, en trois billes.
export const LESSONS = {
  foire: [
    { name: 'LE TOBOGGAN', text: 'Montez la rampe de droite jusqu’en haut.', steps: [{ shots: ['tour'], need: 2, text: 'LE TOBOGGAN' }] },
    { name: 'LE GRAND HUIT', text: 'Montez la rampe de gauche jusqu’en haut.', steps: [{ shots: ['russes'], need: 2, text: 'LE GRAND HUIT' }] },
    { name: 'UN TICKET, UN TOUR', text: 'Une rampe, puis la grande roue, sans perdre la bille.', same: true, steps: [{ shots: ['russes', 'tour'], need: 1, text: 'UNE RAMPE' }, { shots: ['roue'], text: 'LA GRANDE ROUE' }] },
    { mission: 2, text: 'Une mission entière : Zora, ses trois cartes, puis Zora.' },
    { boss: true, text: 'Battez la roue en trois billes.' },
  ],
  automate: [
    { name: 'L’ESCALIER', text: 'Montez la bille à l’étage.', steps: [{ shots: ['escalier'], need: 2, text: 'L’ESCALIER' }] },
    { name: 'LA CHAÎNE', text: 'Montez la rampe de droite.', steps: [{ shots: ['chaine'], need: 2, text: 'LA CHAÎNE' }] },
    { name: 'BLOQUEZ, FRAPPEZ', text: 'Trois goupilles, puis le cœur, sans perdre la bille.', same: true, steps: [{ shots: ['goupille'], need: 3, do: 'guard', text: 'TROIS GOUPILLES' }, { shots: ['coeur'], own: true, text: 'LE CŒUR' }] },
    { mission: 2, text: 'Une mission entière : quatre tirs dans l’ordre, puis le cœur.' },
    { boss: true, text: 'Arrêtez le cœur en trois billes.' },
  ],
  leviathan: [
    { name: 'LA MÂCHOIRE', text: 'Montez la rampe de gauche.', steps: [{ shots: ['machoire'], need: 2, text: 'LA MÂCHOIRE' }] },
    { name: 'L’ABÎME', text: 'Montez la rampe de droite.', steps: [{ shots: ['abime'], need: 2, text: 'L’ABÎME' }] },
    { name: 'LA GUEULE', text: 'Trois tentacules, puis la gueule, sans perdre la bille.', same: true, steps: [{ shots: ['tentacule'], need: 3, do: 'guard', text: 'TROIS TENTACULES' }, { shots: ['gueule'], own: true, do: 'gape', text: 'LA GUEULE' }] },
    { mission: 0, text: 'Une mission entière : la vigie, les deux rampes, puis le phare.' },
    { boss: true, text: 'Achevez le kraken en trois billes.' },
  ],
  volcan: [
    { name: 'LES LIANES', text: 'Montez la rampe de gauche.', steps: [{ shots: ['liane'], need: 2, text: 'LES LIANES' }] },
    { name: 'LE VOLCAN', text: 'Montez la rampe de droite.', steps: [{ shots: ['volcan'], need: 2, text: 'LE VOLCAN' }] },
    { name: 'L’IDOLE ET LE SERPENT', text: 'Abattez le pont, entrez, puis visez un masque.', same: true, steps: [{ shots: ['porte'], need: 3, do: 'guard', text: 'ABATTEZ LE PONT' }, { shots: ['temple'], text: 'ENTREZ DANS LE TEMPLE' }, { shots: ['masque'], text: 'UN MASQUE, AVEC LE SERPENT' }] },
    { mission: 0, text: 'Une mission entière : jaguar, volcan, temple, puis les sentiers.' },
    { boss: true, text: 'Prenez l’idole d’or en trois billes.' },
  ],
  titan: [
    { name: 'LES ANNEAUX', text: 'Montez la rampe de Saturne.', steps: [{ shots: ['saturne'], need: 2, text: 'LES ANNEAUX' }] },
    { name: 'VERS LE TROU NOIR', text: 'Montez la rampe du trou noir.', steps: [{ shots: ['trou'], need: 2, text: 'LE TROU NOIR' }] },
    { name: 'ARMEZ LA FUSÉE', text: 'Trois lettres, puis la fusée, sans perdre la bille.', same: true, steps: [{ shots: ['titan'], need: 3, text: 'TROIS LETTRES' }, { shots: ['fusee'], text: 'LA FUSÉE' }] },
    { mission: 2, text: 'Une mission entière : les lettres, les astéroïdes, le météore, Saturne.' },
    { boss: true, text: 'Refermez le trou noir en trois billes.' },
  ],
};
/** La leçon qui travaille le tir `shot` ; à défaut, la mission. */
export const lessonFor = (id, shot, learnt = []) => { const at = (LESSONS[id] ?? []).findIndex((l, i) => !learnt[i] && l.steps?.some((s) => s.shots.includes(shot))); return at < 0 ? 3 : at; };
