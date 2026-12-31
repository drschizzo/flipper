// Ce que les règles d'une table ne disent pas d'elles-mêmes : comment s'allume chaque multibille, ce que font ses jouets.
// Les noms, les points, les durées et les nombres viennent toujours des règles qui jouent la partie.
export const NOTICE = {
  foire: {
    lead: 'Une nuit de fête foraine. Les rampes donnent des tickets, la grande roue garde vos billes, Zora distribue les missions.',
    multis: { roue: ['roue', 'Deux rampes donnent un ticket (trois, puis quatre pour les suivants). Avec un ticket, montez dans la grande roue : elle garde la bille. À la troisième bille, elle s’emballe.'], parade: ['canard', 'Abattez dix canards au stand de tir.'] },
    engine: ['train', 'Trois tirs aux manèges, à la mailloche ou aux canards le font sortir. Lancez la bille dans le wagon : il la mène au batteur du haut. Vous avez alors cinq secondes pour un grand tir ; le grand huit paie 6 millions, les autres 2,5.'],
    more: [['pomme', 'Les trois pommes d’amour', 'Abattues toutes les trois, tout compte double pendant 20 s.'], ['captif', 'La mailloche', 'Plus la bille captive est frappée fort, plus elle paie. Elle donne aussi la bille en plus, quand elle est allumée.'], ['passe', 'Les manèges', 'Le couloir qui mène aux bouées.']],
  },
  automate: {
    lead: 'Une horloge qui se croit vivante. Chaque tir différent la fait avancer ; à midi, son cœur s’ouvre.',
    multis: { midi: ['coeur', 'Chaque tir différent du précédent avance l’horloge d’une heure, de deux dans un enchaînement. À douze heures, visez le cœur.'], carillon: ['escalier', 'Montez à l’étage par l’escalier et sonnez les trois cloches avec les petits batteurs.'] },
    engine: ['aiguille', 'Quatre rouages l’aimantent. Posez la bille sur le cadran : l’aiguille l’emporte. Une heure s’allume en vert ; un batteur lâche la bille, qui part tout droit. Lâchée à l’heure dite, elle touche sa cible seule.'],
    more: [['goupille', 'Les trois goupilles', 'Sous l’étage. Abattues, elles bloquent le balancier 18 s : la voie du cœur est libre.'], ['rouage', 'Les quatre rouages', 'Une goutte d’huile : les bouées paient quatre fois plus pendant 25 s.'], ['coeur', 'Le balancier', 'Il se balance devant le cœur et renvoie la bille. Attendez qu’il passe, ou bloquez-le.']],
  },
  leviathan: {
    lead: 'Un port, un sous-marin et ce qui dort dessous. La table a un second plateau, sous le hublot.',
    multis: { plongee: ['abime', 'Deux rampes appellent le sous-marin (trois, puis quatre ensuite). Montez alors à l’abîme pour y amarrer la bille. À la troisième, tout plonge.'], kraken: ['tentacule', 'Abattez les trois tentacules, puis plongez la bille dans la gueule. Ils demandent un coup de plus à chaque combat. Pendant le combat, chaque tentacule est un jackpot, la gueule un super jackpot ; trois gueules battent le kraken : 15 millions et la bille en plus.'], tresor: ['harpon', 'Trois harpons ouvrent les Abysses par la cabine. En bas, abattez les trois perles, puis entrez dans le coffre.'] },
    engine: ['ecluse', 'Trois harpons l’arment. Entrez par l’orbite gauche : le sas se remplit, un cran toutes les 0,85 s. Batteur gauche : il se vide et paie les crans atteints. Plein, batteur droit : la bille passe par le rail et le prochain jackpot compte double. Trop tard, il déborde.'],
    more: [['cible-d', 'La vigie', 'Une cible à droite, demandée par certaines missions.'], ['captif', 'La bille captive', 'Donne la bille en plus, quand elle est allumée.']],
  },
  volcan: {
    lead: 'Un temple fermé par un pont-levis, une idole qui avale, un serpent qui recrache.',
    multis: { eruption: ['volcan', 'La rampe du volcan retient les billes dans la lave. À la troisième, il entre en éruption. Après une éruption, repassez par le temple pour rallumer la rampe.'], eclipse: ['lune', 'Touchez la lune et le soleil, deux fois chacun. La première paire fait payer les tambours quatre fois plus.'] },
    engine: ['totem', 'Chaque coup le tourne d’un quart. La face tournée vers vous est ce que paiera le temple : le soleil, 1,5 million ; le jaguar, les deux renvois ; la pluie, la bille protégée ; l’or, un pas vers le final. Trois faces différentes l’apaisent.'],
    more: [['temple', 'Le pont et le serpent', 'Frappez le pont pour l’abaisser : un coup, puis deux, puis trois. La bille entrée ressort par le serpent : il balaie les masques, un batteur le fait cracher.'], ['jaguar', 'Le jaguar', 'Pendant une mission : 8 s de plus. Sinon, il choisit la mission suivante.'], ['captif', 'Le rocher', 'Donne la bille en plus, quand il est allumé.']],
  },
  titan: {
    lead: 'L’espace tel qu’on le rêvait en 1957. Le trou noir avale les billes, la fusée les rend.',
    multis: { horizon: ['trou', 'Abattez T-I-T-A-N pour ouvrir le trou noir, puis montez-y : il garde la bille. À la troisième, l’horizon cède et la fusée les rend toutes.'], anneaux: ['saturne', 'Montez trois fois la rampe de Saturne.'] },
    engine: ['amarrage', 'Les trois antennes radio l’arment. Une bille lente au milieu s’amarre ; une seconde arrive. Percutez la première avec elle : la capsule part, et la cible qu’elle touche paie 4 millions, 8 si c’est la fusée.'],
    more: [['titan', 'T-I-T-A-N', 'Cinq lettres. Abattues, elles ouvrent aussi le champ d’astéroïdes.'], ['radio', 'Les trois antennes', 'Les tourniquets paient cinq fois plus pendant 25 s.'], ['captif', 'Le météore', 'Donne la bille en plus, quand il est allumé.']],
  },
};
/** Vrai pour toutes les tables. */
export const COMMON = [
  ['La relance', 'La première bille perdue dans les quatorze premières secondes est rendue.'],
  ['Les renvois', 'Une bobine sauve la bille dans chaque couloir extérieur, une fois. Les quatre couloirs intérieurs les rechargent.'],
  ['La prime', 'Payée à la bille perdue. Les quatre couloirs intérieurs montent son multiplicateur, jusqu’à ×6.'],
  ['Le mystère', 'Les quatre couloirs intérieurs l’allument, le trou des missions le donne : renvois, bille protégée, bille en plus, jackpot doublé… et, une fois sur deux, un pas de moins vers le final.'],
  ['L’enchaînement', 'Un tir différent du précédent en moins de six secondes multiplie les points, jusqu’à ×7.'],
  ['Le cumul', 'Un même tir paie le jackpot et avance la mission. Le jackpot double si une mission court, triple si le mécanisme est réveillé aussi. Le chrono d’une mission s’arrête pendant un multibille.'],
  ['La bille en plus', 'Trois missions réussies l’allument à la bille captive.'],
  ['Le tilt', 'Secouer la table aide. Trop, trop vite, et la bille est perdue avec sa prime.'],
];
export const KEYS = [['Maj gauche · Maj droite', 'batteurs (ou ← →)'], ['Espace', 'tenir, puis lâcher : lancer'], ['F · J · ↑', 'secouer la table'], ['R', 'les règles'], ['C', 'changer de vue'], ['N', 'musique'], ['P', 'pause'], ['Échap', 'retour au salon']];
