# Document de design

Ce que le jeu propose, les règles qui le font tenir, et les partis pris qui guident toute modification. Les détails de chaque table sont
dans [TABLES.md](TABLES.md) ; l'image et le son, dans [DIRECTION-ARTISTIQUE.md](DIRECTION-ARTISTIQUE.md).

## L'idée

**One more table?** est un jeu de flipper où chaque table en contient une autre. Au milieu du plateau, une petite fenêtre montre la vraie
table du dessous ; quand on l'ouvre, la bille y tombe, sans coupure. Le titre pose la question du jeu : descendre tout de suite découvrir
une table de plus, ou rester marquer de quoi gagner une bille ?

Trois piliers :

1. **Un vrai flipper.** Une bille d'acier, deux boutons, une physique qui permet les gestes des bons joueurs (bille calée, amorti,
   *live catch*). Le joueur ne perd jamais à cause d'une approximation du moteur.
2. **Une descente, pas une liste.** Les tables s'enchaînent dans une partie unique, avec trois billes pour tout le voyage.
3. **Chaque table est un lieu.** Vingt-cinq tables, chacune avec son objet vedette, son mécanisme et son grand moment.

## Les modes

| Mode | Pour qui | Comment on y entre |
|---|---|---|
| **La Descente** | le mode principal | toujours ouverte |
| **Descente composée** | choisir ses tables | deux tables ouvertes |
| **Partie libre** (« Jouer ») | une table seule, règles complètes | gardien de la table battu en Descente |
| **Entraînement** | cinq leçons par table | table rencontrée en Descente |
| **Essai** | une bille, pour voir | toujours ouvert |

Le **Comptoir**, petit flipper de café, ouvre toute Descente et n'existe que là.

## La carrière : le gardien garde la clef

- Tomber sur une table en Descente la **rencontre** : son entraînement s'ouvre.
- Battre son gardien en Descente la **conquiert** : la clef est acquise pour de bon, même si la partie est perdue ensuite.
- Réussir l'épreuve de l'entraînement ne donne pas la table, seulement un raccourci : au début de la seconde mission, un tir de plus
  défie le gardien tout de suite.
- Trois **marques** se gravent sur le tablier d'une table : la clef, le gardien battu de nuit, le final gagné en partie libre.
- La carrière ne donne **aucune puissance**. On progresse en jouant mieux et en connaissant les tables.

Les tables sont rangées en trois **cercles** : simples, moyennes (après trois clefs), retorses (après huit clefs).

### L'itinéraire

Une Descente tirée au sort passe par le Comptoir puis **cinq tables**, de la plus simple à la plus retorse, dont trois à conquérir tant
qu'il en reste. La première est toujours une table simple à conquérir, s'il en reste : personne n'est bloqué. La table qui vous a battu
revient au tirage suivant ; après deux défaites de suite contre elle, elle passe son tour.

Une Descente **composée** compte de deux à huit tables ouvertes, dans l'ordre voulu, plus éventuellement une seule **proie** : une table
rencontrée mais pas conquise, toujours tout en bas. Cette proie compte dans les huit tables au plus.

## Une Descente, pas à pas

### 1. Ouvrir la fenêtre

Au Comptoir, trois cibles l'ouvrent. Plus bas, chaque table est un **acte** :

1. deux **missions**, tirées parmi les cinq de la table ;
2. puis le **gardien**, qui est toujours le même pour une table donnée.

Une mission est une suite d'étapes : des tirs à réussir, parfois dans l'ordre, parfois contre la montre, parfois plusieurs fois. Une seule
chose à faire à la fois ; les flèches du plateau ne montrent que les tirs demandés. Perdre une bille ne fait pas perdre l'étape en cours ;
dépasser un temps limité ramène à l'étape d'avant.

Deux coups de pouce :

- **Le tir offert.** Les beaux tirs chargent une jauge ; pleine, un éclair réussit à votre place le prochain tir demandé. Jamais le
  coup décisif d'un gardien : celui-là vaut seulement une protection de la bille.
- **Les surprises.** Quand rien ne presse, la bille peut réveiller l'une des attractions de la table : proies à chasser, canon à pointer,
  miroirs qui téléportent, griffe à laquelle arracher la bille, tempête, apesanteur, colosse à abattre. Réussie, elle offre un tir.

### 2. Tomber ou rester

Le joueur a **trois billes pour toute la Descente** (cinq au plus). Chaque table en rend deux, à deux paliers de points faits sur elle.

Gardien battu, la fenêtre s'ouvre et aspire la bille. S'il reste une bille à gagner ici, le temps se suspend sur le **seuil** :

- batteur droit : **tomber**. C'est aussi ce qui arrive si l'on ne répond pas au bout de cinq secondes environ ;
- batteur gauche : **rester**. La porte se ferme, les grands tirs s'allument et paient chacun un vingtième du second palier. Plus de
  jauge, plus de surprise, plus de musique : un battement de cœur. Le palier atteint rend une bille et rouvre la porte ; le tir de sortie
  de la table la rouvre aussi, et repose la question. On ne sort jamais par accident.

C'est la décision centrale du jeu. Elle doit rester lisible en un coup d'œil et coûter quelque chose dans les deux sens.

### 3. L'envers du flipper

Entre deux tables, la bille traverse la machine : un puits de bois, de câbles et de bobines. Les deux batteurs y deviennent deux
**aimants**. Trois fois de suite :

- traverser deux **bobines** met le courant ;
- puis on choisit son bonus en passant d'un côté ou de l'autre.

Heurter une cloison fait lâcher le dernier bonus. Un parcours parfait rend une bille (ou 5 millions si la bourse est pleine). Plus on est
bas, plus on tombe vite.

| Bonus | Effet, sur la table suivante seulement |
|---|---|
| **Jumelle** | une bille de plus en jeu, à l'arrivée et à chaque nouvelle bille (quatre en jeu au plus) |
| **Points ×2** | tout compte double |
| **Foudre** | huit bouées chargent un tir offert |
| **Renvoi** | les couloirs extérieurs se réarment tout seuls, vingt secondes après avoir servi |
| **Ressort** | il sauve, une fois par bille, celle qui file au milieu |

### 4. Boucler

La dernière table contient le Comptoir. Y tomber commence un nouveau **tour** : 50 millions de points, une pente plus raide (un demi-degré
par tour, huit degrés au plus), des étapes plus longues et des paliers plus hauts. Un tour sur deux se joue **de nuit**.

### 5. Perdre

Un **bilan** dit ce qui a manqué : l'étape en cours, le tir le plus manqué, par où les billes sont parties, les points qui séparaient
d'une bille. Deux réponses, une par batteur : s'entraîner sur la leçon utile, ou repartir. La mission qui a vaincu le joueur revient à
son prochain passage sur cette table : c'est la **revanche**.

Au premier Comptoir, une bille perdue ne coûte rien, et l'on n'en emporte que 5 millions de points au plus.

## Une table en partie libre

Chaque table jouée seule a ses règles complètes, en trois billes :

- **six missions**, lancées au trou des missions ;
- un **grand multibille** à trois billes avec super jackpot, et un **petit** à deux billes (le Léviathan en a un de plus) ;
- un **mécanisme** propre à la table, que certains tirs réveillent ;
- des **attractions** à collectionner ; les trois gagnées lancent la **Grande Folie**, où tout surgit à la fois ;
- un **final**, quand les six missions sont réussies **ou** les six sceaux réunis.

Les **six sceaux** sont de nature différente, pour que chaque style de jeu mène au final : missions, super jackpot, petit multibille,
mécanisme, adresse (enchaînements), Grande Folie. Gagner le final efface les sceaux et relève leurs exigences.

Règles communes :

| Règle | Effet |
|---|---|
| Relance | bille rendue dans les quatorze premières secondes |
| Enchaînement | un tir différent du précédent en moins de six secondes, jusqu'à ×7 |
| Cumul | un même tir paie le jackpot **et** avance la mission ; le jackpot double ou triple si autre chose court en même temps |
| Renvois | une bobine par couloir extérieur, rechargée par les quatre couloirs intérieurs |
| Prime | payée à la bille perdue ; son multiplicateur monte jusqu'à ×6 par les couloirs, ×8 par le mystère |
| Mystère | un lot au trou des missions ; une fois sur deux, un pas de moins vers le final |
| Bille en plus | allumée à la bille captive par trois missions réussies |
| Tilt | deux avertissements, puis la bille et sa prime sont perdues |

## Les grands moments

Une fois par partie et par table, l'objet vedette prend la bille et la caméra y entre avec elle : la serrure du coffre, le train fantôme,
le rouleau de la vague, le cylindre de la roulette. On y joue dix à quinze secondes, autrement, **avec les deux mêmes boutons**. Les
tables s'arrêtent pendant ce temps.

- **Réussi** : 5 millions, et le gardien de la table perd une étape (en Descente).
- **Manqué** : 1 million, et la bille revient en jeu. Jamais de punition.

Il y a douze façons de jouer, réparties entre les vingt-cinq tables :

| Façon | Le geste |
|---|---|
| Écho | écouter un air, puis le rejouer |
| Battement | frapper du bon côté, au bon instant |
| Viseur | un bouton fixe la largeur, l'autre la hauteur |
| Charge | lever ou baisser la lance |
| Lâcher | laisser tomber la bille au bon moment |
| Équilibre | rester dans la zone |
| Rouleau | prendre de l'élan d'une paroi à l'autre |
| Rotors | un rotor par bouton, les deux pour monter |
| Vol | un bouton pour monter, l'autre pour descendre |
| Amarrage | pousser à gauche ou à droite, freiner des deux mains |
| Balancier d'astres | lâcher la bille vers l'astre suivant |
| Serrure | freiner deux disques sur leur encoche |

Un grand moment doit rester **rare** : c'est ce qui en fait un souvenir.

## L'entraînement

Cinq leçons par table : deux tirs isolés, un enchaînement dans la même bille, une mission entière, puis l'**épreuve** du gardien, en trois
billes. Dans les quatre premières, les billes sont sans fin.

L'aide montre **quand** appuyer : une zone de lumière sur le batteur, là où la bille doit être, trois tops réguliers qui précèdent
l'instant juste, puis le verdict en millisecondes, trop tôt ou trop tard.

## L'interface

- Tout tient sur un **rail** de fils laqués, au bord gauche de l'écran : un voyant par étape, et en bas, sur le lance-bille, les billes qui
  restent. Le score et les annonces sont sur le **compteur** à tambours de la machine.
- Rien ne se pose au-dessus de la table, sauf ce que le joueur demande (règles) ou ce qui attend sa réponse (seuil, bilan).
- Toute question se répond **avec les batteurs**.
- Le **salon** est un puits : les tables l'une sous l'autre, comme on y tombe. Survoler une table, ou la toucher, lève son relevé au trait.
- Les **règles** se lisent partout avec **R**. Leurs nombres viennent des règles jouées, jamais d'un texte recopié.

### Commandes

| Action | Clavier | Tactile |
|---|---|---|
| Batteur gauche | Maj gauche, ←, Q, A | moitié gauche de l'écran |
| Batteur droit | Maj droite, →, M, L | moitié droite |
| Lancer | Espace ou ↓, tenir puis lâcher | en bas à droite, quand la bille est au lanceur |
| Secouer | F, J, ↑ | — |
| Partie neuve | Entrée | toucher l'écran |
| Règles, vue, pause, musique | R, C, P, N | — |
| Leçon suivante | T | — |
| Mesures d'affichage | I | — |
| Retour au salon | Échap | — |

Les lettres désignent des **positions** sur un clavier américain (`event.code`) : sur un clavier français, `KeyQ` est la touche A,
`KeyA` la touche Q, et `KeyM` la touche « , ».

## Principes de conception

Ils servent à juger toute nouvelle idée.

1. **Une règle en une phrase.** Si la raison d'un changement ne se voit pas sur la table, l'idée n'est pas prête.
2. **Effet immédiat.** Au flipper, on maîtrise mal sa bille : rien ne doit exiger de préparer longtemps à l'avance un tir précis.
3. **Jamais de ralenti**, ni de la bille, ni du temps.
4. **Pas de gadget.** Un bonus ou un mécanisme change ce que l'on fait de la bille ; sinon il n'existe pas.
5. **La table reste visible.** Aucun panneau par-dessus le jeu sans geste du joueur.
6. **Rien ne se débloque par simple présence.** Une table s'obtient en battant son gardien.
7. **Une seule chose à faire à la fois** en Descente ; l'abondance est réservée à la partie libre.
8. **Ne pas répéter.** Deux tables ne partagent pas le même objet vedette, ni le même décor repeint.
9. **Un trou visé avale la bille**, même lancée fort, et la rend à un batteur, jamais entre les deux.

## Réglages

| Réglage | Valeur | Où |
|---|---|---|
| Billes d'une Descente, maximum | 3, 5 | `BALLS`, `PURSE` dans `src/kit/descent.js` |
| Paliers de bille d'une table | 18 à 60 M, puis 45 à 140 M ; +25 % par tour | `balls` dans `src/tables/<id>/rules.js` |
| Protection à l'arrivée sur une table | 14 s, moins 2 s par étage, 5 s au moins | `src/kit/descent.js` |
| Pente, pas par tour, limite | 6,5°, 0,5°, 8° | `PITCH`, `STEEPER`, `STEEPEST` dans `src/kit/descent.js` |
| Cercles | 0, 3, 8 clefs | `CIRCLES` dans `src/career.js` |
| Grand moment : au plus tôt | 20 s de jeu sur la table | `PAUSE` dans `src/kit/moments.js` |
| Force des batteurs | | `Flipper` dans `src/physics/shapes.js` |

La difficulté se dégrossit au robot (`tools/descente.mjs`, voir [OUTILS.md](OUTILS.md)), puis se juge en jouant.
