// Les leçons de chaque table : deux tirs isolés, un enchaînement dans la même bille, une mission, puis l'épreuve du gardien.
// `same` : perdre la bille ramène à la première étape ; `mission` : rang dans l'acte ; `boss` : le gardien, en trois billes.
export const LESSONS = {
  foire: [
    { name: 'LE TOBOGGAN', text: 'Montez la rampe de droite jusqu’en haut.', tip: 'Batteur gauche. Calez d’abord la bille, batteur levé.', steps: [{ shots: ['tour'], need: 2, text: 'LE TOBOGGAN' }] },
    { name: 'LE GRAND HUIT', text: 'Montez la rampe de gauche jusqu’en haut.', tip: 'Batteur droit. C’est la rampe la plus étroite : visez avant de frapper.', steps: [{ shots: ['russes'], need: 2, text: 'LE GRAND HUIT' }] },
    { name: 'UN TICKET, UN TOUR', text: 'Une rampe, puis la grande roue, sans perdre la bille.', tip: 'La roue se vise surtout du batteur gauche.', same: true, steps: [{ shots: ['russes', 'tour'], need: 1, text: 'UNE RAMPE' }, { shots: ['roue'], text: 'LA GRANDE ROUE' }] },
    { mission: 2, text: 'Une mission entière : Zora, ses trois cartes, puis Zora.', tip: 'Prenez les tirs dans l’ordre qui vous arrange.' },
    { boss: true, text: 'Battez la roue en trois billes.', tip: 'Pendant les jackpots, gardez une bille calée.' },
  ],
  automate: [
    { name: 'L’ESCALIER', text: 'Montez la bille à l’étage.', tip: 'Batteur droit. Trop court ? Calez d’abord la bille.', steps: [{ shots: ['escalier'], need: 2, text: 'L’ESCALIER' }] },
    { name: 'LA CHAÎNE', text: 'Montez la rampe de droite.', tip: 'Batteur gauche, bille calée.', steps: [{ shots: ['chaine'], need: 2, text: 'LA CHAÎNE' }] },
    { name: 'BLOQUEZ, FRAPPEZ', text: 'Trois goupilles, puis le cœur, sans perdre la bille.', tip: 'Batteur gauche pour les goupilles, puis n’importe lequel.', same: true, steps: [{ shots: ['goupille'], need: 3, do: 'guard', text: 'TROIS GOUPILLES' }, { shots: ['coeur'], own: true, text: 'LE CŒUR' }] },
    { mission: 2, text: 'Une mission entière : quatre tirs dans l’ordre, puis le cœur.', tip: 'Un seul tir compte : celui qu’éclaire le projecteur.' },
    { boss: true, text: 'Arrêtez le cœur en trois billes.', tip: 'Les goupilles d’abord : elles figent le balancier.' },
  ],
  leviathan: [
    { name: 'LA MÂCHOIRE', text: 'Montez la rampe de gauche.', tip: 'Batteur droit, bille calée.', steps: [{ shots: ['machoire'], need: 2, text: 'LA MÂCHOIRE' }] },
    { name: 'L’ABÎME', text: 'Montez la rampe de droite.', tip: 'Batteur gauche, bille calée.', steps: [{ shots: ['abime'], need: 2, text: 'L’ABÎME' }] },
    { name: 'LA GUEULE', text: 'Trois tentacules, puis la gueule, sans perdre la bille.', tip: 'Tout droit : les deux batteurs y vont aussi bien.', same: true, steps: [{ shots: ['tentacule'], need: 3, do: 'guard', text: 'TROIS TENTACULES' }, { shots: ['gueule'], own: true, do: 'gape', text: 'LA GUEULE' }] },
    { mission: 0, text: 'Une mission entière : la vigie, les deux rampes, puis le phare.', tip: 'Dans le roulis, calez la bille avant chaque rampe.' },
    { boss: true, text: 'Achevez le kraken en trois billes.', tip: 'Quand il enrage, ses tentacules comptent aussi.' },
  ],
  volcan: [
    { name: 'LES LIANES', text: 'Montez la rampe de gauche.', tip: 'Batteur droit, bille calée.', steps: [{ shots: ['liane'], need: 2, text: 'LES LIANES' }] },
    { name: 'LE VOLCAN', text: 'Montez la rampe de droite.', tip: 'Batteur gauche, bille calée.', steps: [{ shots: ['volcan'], need: 2, text: 'LE VOLCAN' }] },
    { name: 'L’IDOLE ET LE SERPENT', text: 'Abattez le pont, entrez, puis visez un masque.', tip: 'Le serpent balaie la table : un batteur le fait cracher.', same: true, steps: [{ shots: ['porte'], need: 3, do: 'guard', text: 'ABATTEZ LE PONT' }, { shots: ['temple'], text: 'ENTREZ DANS LE TEMPLE' }, { shots: ['masque'], text: 'UN MASQUE, AVEC LE SERPENT' }] },
    { mission: 0, text: 'Une mission entière : jaguar, volcan, temple, puis les sentiers.', tip: 'Pour les sentiers, visez tout au bord de la table.' },
    { boss: true, text: 'Prenez l’idole d’or en trois billes.', tip: 'Une seule rampe suffit à déclencher l’éruption.' },
  ],
  titan: [
    { name: 'LES ANNEAUX', text: 'Montez la rampe de Saturne.', tip: 'Batteur droit : c’est la rampe la plus large.', steps: [{ shots: ['saturne'], need: 2, text: 'LES ANNEAUX' }] },
    { name: 'VERS LE TROU NOIR', text: 'Montez la rampe du trou noir.', tip: 'Calez la bille à droite avant de tirer.', steps: [{ shots: ['trou'], need: 2, text: 'LE TROU NOIR' }] },
    { name: 'ARMEZ LA FUSÉE', text: 'Trois lettres, puis la fusée, sans perdre la bille.', tip: 'Pour la fusée : batteur gauche.', same: true, steps: [{ shots: ['titan'], need: 3, text: 'TROIS LETTRES' }, { shots: ['fusee'], text: 'LA FUSÉE' }] },
    { mission: 2, text: 'Une mission entière : les lettres, les astéroïdes, le météore, Saturne.', tip: 'Les cinq lettres tombées, tirez vite derrière elles.' },
    { boss: true, text: 'Refermez le trou noir en trois billes.', tip: 'Il doit avaler une bille avant les jackpots.' },
  ],
};
/** La leçon qui travaille le tir `shot` ; à défaut, la mission. */
export const lessonFor = (id, shot, learnt = []) => { const at = (LESSONS[id] ?? []).findIndex((l, i) => !learnt[i] && l.steps?.some((s) => s.shots.includes(shot))); return at < 0 ? 3 : at; };
