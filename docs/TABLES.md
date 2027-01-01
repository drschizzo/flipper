# Les tables

Les vingt-cinq tables et le Comptoir, telles qu'elles se jouent. Les nombres et les noms viennent des règles (`src/tables/<id>/rules.js`), qui
font foi ; en jeu, la touche **R** ouvre la page complète de chaque table, avec son plan. Les notions communes (mission, gardien, sceau,
grand moment) sont dans [DESIGN.md](DESIGN.md).

Le **cercle** dit quand la table entre au tirage d'une Descente : simple, dès le début ; moyen, après trois clefs ; retors, après huit.

| Table | `id` | Cercle | Ce qui n'appartient qu'à elle |
|---|---|---|---|
| [Minuit à la foire](#foire) | `foire` | simple | grande roue qui emporte les billes, tour-toboggan, stand de canards mobiles, plateau tournant |
| [Le Grand Automate](#automate) | `automate` | moyen | étage à deux batteurs et trois cloches, balancier devant le cœur, horloge que les tirs font avancer |
| [Le Léviathan](#leviathan) | `leviathan` | moyen | kraken à trois tentacules, second plateau sous un hublot, sous-marin à trois billes, grue du port |
| [Le Temple du Volcan](#volcan) | `volcan` | retors | pont-levis à abattre, rail en spirale qui garde trois billes jusqu'à l'éruption, serpent qui crache la bille au signal du joueur |
| [Cap sur Titan](#titan) | `titan` | retors | trou noir où la bille tourne avant de tomber, fusée qui la rend à la verticale, champ d'astéroïdes |
| [La Nuit étoilée](#etoiles) | `etoiles` | simple | trois tourbillons de ciel que les batteurs retournent, onze étoiles à allumer, cyprès qui barre la rue, lune qui garde les billes |
| [La Grande Vague](#vague) | `vague` | moyen | lame qui prend la bille et la jette du haut de sa crête, trois barques à charger, houle qui incline le plateau, mont Fuji |
| [Le Jardin des délices](#delices) | `delices` | retors | triptyque dont les volets ferment l'Éden ou l'enfer, fraise géante à pousser, prince-oiseau, harpe |
| [Le Fantôme de l’Opéra](#opera) | `opera` | moyen | orgue à cinq tuyaux, lustre qui descend puis tombe, rideau de scène, barque sur le lac |
| [Le Terrier du lapin](#terrier) | `terrier` | simple | tasses tournantes, cartes-gardes, chat qui s'efface jusqu'au sourire, croquet, montre |
| [La Créature](#foudre) | `foudre` | retors | bobines à charger, table d'opération hissée dans l'orage, levier à couteaux, aimant à arc |
| [Quai numéro 13](#noir) | `noir` | moyen | coffre à combinaison, porte à tambour, métro aérien, projecteur ; tout en noir et blanc, et un rouge |
| [Pluie de néons](#neon) | `neon` | retors | ascenseur à trois étages, aiguillage, mur de données à percer, drone à piloter à deux batteurs |
| [Une pièce de plus](#pixel) | `pixel` | simple | mur de neuf briques, escadre qui descend, labyrinthe à aiguilles, serpent à diriger, borne à écran animé |
| [Carnaval de Venise](#venise) | `venise` | moyen | gondole dont on choisit le canal, Rialto en rampe, masques qui se retournent, acqua alta |
| [Don Quichotte](#quichotte) | `quichotte` | simple | grand moulin dont les ailes cueillent la bille et la jettent, joute à la lance, auberge, moutons à disperser |
| [Le Voyage dans la Lune](#melies) | `melies` | simple | canon que l'on pointe aux batteurs vers l'œil d'une Lune qui avance sur son rail, parapluie, manivelle à pellicule |
| [La Fête des morts](#calavera) | `calavera` | simple | crâne de sucre qui mâche et recrache, Catrina qui fait valser la bille, autel aux offrandes, étage à deux batteurs, château de feu |
| [Rien ne va plus](#casino) | `casino` | simple | roulette où la bille tourne et hésite, vingt-et-un au sabot, coffre-fort, bandit manchot, grand escalier |
| [Le Rapide d’Orient](#orient) | `orient` | moyen | train à vapeur qui traverse le plateau et emporte la bille, plaque tournante à trois voies, valises, avalanche |
| [Baba Yaga](#yaga) | `yaga` | moyen | isba sur pattes de poule qui se tourne, marche et couve la bille, bouleau-catapulte, mortier volant, oies-cygnes |
| [Les Mille et Une Nuits](#nuits) | `nuits` | moyen | tapis volant que l'on penche, lampe à frotter et trois vœux, caverne à mot de passe, contes interrompus à l'aube |
| [La Tour de Babel](#babel) | `babel` | retors | tour qui monte d'un étage à force de tirs puis s'écroule, roue à écureuil, barque de briques, port d'Anvers |
| [Le Tombeau scellé](#pharaon) | `pharaon` | retors | balance où la bille pèse contre une plume, cercueils emboîtés, escalier à désensabler, miroirs, scarabée |
| [Point, ligne, plan](#dessau) | `dessau` | retors | cercle qui roule sur une ligne en équilibre, pendule, mélodie des trois formes, grille qui rejoue la partition du joueur |

## Le Comptoir (`comptoir`)

Café de la Gare, 1962. Un petit flipper de café, qui n'existe que dans la Descente : il l'ouvre, et la dernière table le contient. Trois cibles
ouvrent sa fenêtre. Il n'a ni missions, ni gardien, ni mécanisme : il enseigne le principe du jeu. C'est aussi la seule table au rendu
photoréaliste, dans la salle d'un café ; toutes les autres sont encastrées dans la machine.

<a id="foire"></a>

## Minuit à la foire

*Grande Fête foraine · 1931.*

Une nuit de fête foraine. Les rampes donnent des tickets, la grande roue garde vos billes, Zora distribue les missions.

- **Mécanisme, Le train fantôme.** Trois tirs aux manèges, à la mailloche ou aux canards le font sortir. Lancez la bille dans le wagon :
  il la mène au batteur du haut. Vous avez alors cinq secondes pour un grand tir ; le grand huit paie 6 millions, les autres 2,5.
- **Multibille, La roue s’emballe !** (3 billes). Deux rampes donnent un ticket (trois, puis quatre pour les suivants). Avec un ticket,
  montez dans la grande roue : elle garde la bille. À la troisième bille, elle s’emballe.
- **Multibille, La parade** (2 billes). Abattez dix canards au stand de tir.
- **Grand moment, Dans le train fantôme** (Battement) : le wagon vous emmène dans le tunnel. Des fantômes surgissent à gauche ou à droite
  : le bouton de leur côté les renvoie, quand ils sont tout près.
- **En Descente.** Missions : Les chevaux s’échappent ; L’homme-canon ; Les cartes de Zora ; Le grand tour ; Le train fantôme. Gardien :
  La grande roue. Une bille à 28 puis 80 millions.
- **Final.** Minuit sonne.

<a id="automate"></a>

## Le Grand Automate

*Palais de l’Horlogerie · 1889.*

Une horloge qui se croit vivante. Chaque tir différent la fait avancer ; à midi, son cœur s’ouvre.

- **Mécanisme, L’aiguille aimantée.** Quatre rouages l’aimantent. Posez la bille sur le cadran : l’aiguille l’emporte. Une heure s’allume
  en vert ; un batteur lâche la bille, qui part tout droit. Lâchée à l’heure dite, elle touche sa cible seule.
- **Multibille, Douze coups !** (3 billes). Chaque tir différent du précédent avance l’horloge d’une heure, de deux dans un enchaînement.
  À douze heures, visez le cœur.
- **Multibille, Le carillon** (2 billes). Montez à l’étage par l’escalier et sonnez les trois cloches avec les petits batteurs.
- **Grand moment, Dans les rouages** (Balancier d’astres) : vous entrez dans le mouvement. La bille tourne avec une roue ; un bouton la
  fait sauter sur la suivante. L’aiguille bleue dit où elle partirait. Montez jusqu’au rubis.
- **En Descente.** Missions : Le carillon ; Les souris mécaniques ; Le tour du cadran ; Le canon de midi ; L’heure juste. Gardien : Le
  balancier. Une bille à 37 puis 80 millions.
- **Final.** L’automate s’éveille.

<a id="leviathan"></a>

## Le Léviathan

*Compagnie des Abysses · 1900.*

Un port, un sous-marin et ce qui dort dessous. La table a un second plateau, sous le hublot.

- **Mécanisme, L’écluse.** Trois harpons l’arment. Entrez par l’orbite gauche : le sas se remplit, un cran toutes les 0,85 s. Batteur
  gauche : il se vide et paie les crans atteints. Plein, batteur droit : la bille passe par le rail et le prochain jackpot compte double.
  Trop tard, il déborde.
- **Multibille, Plongée ! Plongée !** (3 billes). Deux rampes appellent le sous-marin (trois, puis quatre ensuite). Montez alors à l’abîme
  pour y amarrer la bille. À la troisième, tout plonge.
- **Multibille, Combat du kraken** (3 billes). Abattez les trois tentacules, puis plongez la bille dans la gueule. Ils demandent un coup
  de plus à chaque combat. Pendant le combat, chaque tentacule est un jackpot, la gueule un super jackpot ; trois gueules battent le
  kraken : 15 millions et la bille en plus.
- **Multibille, Le trésor** (2 billes). Trois harpons ouvrent les Abysses par la cabine. En bas, abattez les trois perles, puis entrez
  dans le coffre.
- **Grand moment, L’œil du kraken** (Viseur) : vous plongez au harpon. Le projecteur balaie l’eau : un bouton arrête sa largeur, l’autre
  sa hauteur, et le coup part. Touchez l’œil trois fois.
- **En Descente.** Missions : Tempête en vue ; Les Abysses ; Les crabes ; Le câble coupé ; L’écluse. Gardien : Le kraken. Une bille à 42
  puis 92 millions.
- **Final.** Le réveil du Léviathan.

<a id="volcan"></a>

## Le Temple du Volcan

*Expédition perdue · 1936.*

Un temple fermé par un pont-levis, une idole qui avale, un serpent qui recrache.

- **Mécanisme, Le totem.** Chaque coup le tourne d’un quart. La face tournée vers vous est ce que paiera le temple : le soleil, 1,5
  million ; le jaguar, les deux renvois ; la pluie, la bille protégée ; l’or, un pas vers le final. Trois faces différentes l’apaisent.
- **Multibille, Éruption !** (3 billes). La rampe du volcan retient les billes dans la lave. À la troisième, il entre en éruption. Après
  une éruption, repassez par le temple pour rallumer la rampe.
- **Multibille, Éclipse** (2 billes). Touchez la lune et le soleil, deux fois chacun. La première paire fait payer les tambours quatre
  fois plus.
- **Grand moment, Face à l’idole** (Viseur) : le totem tourné, le temple vous mène devant l’idole. Deux rais de soleil la balaient ;
  chaque bouton en arrête un, et la catapulte tire où ils se croisent. Nourrissez la bouche qui brûle.
- **En Descente.** Missions : Le feu sacré ; Les masques maudits ; L’éclipse ; Les scarabées ; Le totem. Gardien : L’idole. Une bille à 35
  puis 77 millions.
- **Final.** La colère du volcan.

<a id="titan"></a>

## Cap sur Titan

*Astronautique populaire · 1957.*

L’espace tel qu’on le rêvait en 1957. Le trou noir avale les billes, la fusée les rend.

- **Mécanisme, L’amarrage.** Les trois antennes radio l’arment. Une bille lente au milieu s’amarre ; une seconde arrive. Percutez la
  première avec elle : la capsule part, et la cible qu’elle touche paie 4 millions, 8 si c’est la fusée.
- **Multibille, Horizon franchi !** (3 billes). Abattez T-I-T-A-N pour ouvrir le trou noir, puis montez-y : il garde la bille. À la
  troisième, l’horizon cède et la fusée les rend toutes.
- **Multibille, Les anneaux chantent** (2 billes). Montez trois fois la rampe de Saturne.
- **Grand moment, Manœuvre d’amarrage** (Amarrage) : vous pilotez la capsule. Chaque bouton pousse d’un côté et rien ne freine dans le
  vide ; les deux ensemble ralentissent l’approche. Arrivez droit et lentement.
- **En Descente.** Missions : Premier contact ; Moteurs coupés ; Pluie de météores ; Rendez-vous spatial ; Sortie dans l’espace. Gardien :
  Le trou noir. Une bille à 56 puis 122 millions.
- **Final.** Atterrissage sur Titan.

<a id="etoiles"></a>

## La Nuit étoilée

*Saint-Rémy · juin 1889.*

Saint-Rémy, juin 1889, par la fenêtre. Trois tourbillons entraînent la bille ; chaque batteur retourne le ciel de son côté.

- **Mécanisme, Le ciel se met en marche.** Trois passages dans la rue ou dans le grand tourbillon l’arment. La bille y tourne, une étoile
  s’allume à chaque pas, le prix monte. Un batteur la lâche ; à la onzième étoile, vite, ou le ciel la laisse filer.
- **Multibille, La nuit étoilée** (3 billes). Quatre iris, ou les onze étoiles, réveillent la lune. Elle garde alors deux billes ; à la
  troisième, elle les rend toutes, et la nuit commence.
- **Multibille, Terrasse du café** (2 billes). Montez trois fois la spirale.
- **Grand moment, D’un astre à l’autre** (Balancier d’astres) : vous entrez dans la toile. La bille tourne autour d’un astre ; un bouton
  la lâche, et le suivant l’attrape si elle part vers lui.
- **En Descente.** Missions : La grande ourse ; Le mistral ; Le village endormi ; Les iris ; La chambre jaune. Gardien : Le ciel tout
  entier. Une bille à 54 puis 118 millions.
- **Final.** Le ciel tout entier.

<a id="vague"></a>

## La Grande Vague

*Au large de Kanagawa · 1831.*

Au large de Kanagawa, 1831. La houle incline doucement la table ; au loin, tout petit, le mont Fuji.

- **Mécanisme, La lame se dresse.** Trois coups dans l’écume la dressent. Entrez dans son creux : elle soulève la bille. À la crête, quand
  l’écume s’allume, un batteur la jette sur le rail du haut ; trop tôt ou trop tard, elle s’écroule.
- **Multibille, La grande vague** (3 billes). Chargez les trois barques : elles s’enfoncent et découvrent le Fuji. Il garde deux billes ;
  à la troisième, la vague déferle.
- **Multibille, Pêche miraculeuse** (2 billes). Passez quatre fois au moulin.
- **Grand moment, Dans le rouleau** (Rouleau) : vous filez dans le rouleau. Les boutons balancent la bille d’une paroi à l’autre ; passez
  par les trouées de l’écume.
- **En Descente.** Missions : Les pêcheurs ; La marée ; Trente-six vues ; La lame ; Le vent du sud. Gardien : La lame de fond. Une bille à
  55 puis 120 millions.
- **Final.** La lame de fond.

<a id="delices"></a>

## Le Jardin des délices

*Bois-le-Duc · vers 1500.*

Bois-le-Duc, vers 1500. L’Éden à gauche, l’Enfer à droite : un tir réussi referme son volet et ouvre l’autre.

- **Mécanisme, Le triptyque.** La chouette, l’œuf et l’Éden l’éveillent. Un seul volet reste ouvert : celui du dernier batteur pressé.
  Passez trois fois ; du côté demandé, le passage paie double.
- **Multibille, Les bulles crèvent !** (3 billes). Les bêtes de l’Éden lui ouvrent le bec : le prince-oiseau garde la bille suivante dans
  une bulle. À la troisième, toutes crèvent.
- **Multibille, L’enfer musical** (2 billes). Quatre passages sur la harpe.
- **Grand moment, Dans une bulle** (Équilibre) : une bulle vous emporte au-dessus du jardin. Un rai de lumière s’y promène : gardez la
  bulle dedans, elle monte.
- **En Descente.** Missions : L’éden ; La cavalcade ; Les fruits ; L’enfer musical ; La nef des fous. Gardien : L’homme-arbre. Une bille à
  34 puis 95 millions.
- **Final.** Le jardin des délices.

<a id="opera"></a>

## Le Fantôme de l’Opéra

*Palais Garnier · 1881.*

Paris, 1881. Un lustre garde les billes au-dessus du grand escalier ; quelqu’un, dans les murs, tient la chaîne.

- **Mécanisme, L’orgue d’erik.** La barque, la trappe et la loge l’éveillent. Il joue quatre notes ; rejouez-les sur les cinq tuyaux. Une
  note voisine passe, la note juste paie double, et à chaque erreur il devient plus indulgent.
- **Multibille, Le lustre tombe !** (3 billes). Quand la flèche de l’escalier est allumée, le lustre hisse la bille et descend d’un cran.
  À la troisième, il tombe et les rend toutes. L’orgue rallume la flèche.
- **Multibille, Le bal masqué** (2 billes). Quatre traversées du lac.
- **Grand moment, L’orgue d’erik** (Écho) : vous entrez dans l’orgue. Erik joue un air sur deux tuyaux, à gauche et à droite : rejouez-le.
  Trois airs, chacun plus long.
- **En Descente.** Missions : La loge n° 5 ; Le bal masqué ; Faust ; Les dessous ; La chambre des supplices. Gardien : Erik. Une bille à
  26 puis 74 millions.
- **Final.** Don juan triomphant.

<a id="terrier"></a>

## Le Terrier du lapin

*Un après-midi d’or · 1865.*

Un après-midi d’or, au fond d’un terrier. Le miroir met les couverts, la théière sert vos billes dans les tasses, le terrier donne les
missions.

- **Mécanisme, La montre du lapin.** Quatre coups aux rosiers, aux cartes ou au chat la réveillent. Lancez l’aiguille avec la bille ; un
  batteur la freine. Elle paie l’heure qu’elle marque, 500 000 par heure, au prochain grand tir.
- **Multibille, Un thé de fous !** (3 billes). Le miroir met un couvert (une montée, puis deux). Le couvert mis, montez à la théière : la
  tasse garde la bille. À la troisième, les tasses renversent tout.
- **Multibille, Le croquet de la reine** (2 billes). Peignez les trois rosiers en rouge, puis frappez le hérisson.
- **Grand moment, De l’autre côté du miroir** (Écho) : le miroir donne un air sur ses deux tasses ; rejouez-le sur les vôtres, à l’envers
  : sa gauche est votre droite.
- **En Descente.** Missions : Buvez-moi, mangez-moi ; Il est toujours six heures ; Le croquet de la reine ; Qui a volé les tartes ? ; Les
  conseils de la chenille. Gardien : La reine de cœur. Une bille à 28 puis 80 millions.
- **Final.** Le réveil.

<a id="foudre"></a>

## La Créature

*Laboratoire du docteur F. · 1818.*

Ingolstadt, 1818. Les rampes chargent deux bobines, un levier ouvre l’allée, la table hisse la bille dans l’orage. La crypte donne les
missions.

- **Mécanisme, L’orage est là.** Quatre coups aux organes, au cœur ou au couloir des bocaux l’appellent, et le levier s’abat seul. La
  bille couchée monte dans l’orage : le ciel se charge et se décharge. Appuyez sur un batteur quand l’éclair est au plus fort. De 2 à 10
  millions.
- **Multibille, Il vit !** (3 billes). Chaque rampe charge une bobine : deux montées de chaque côté, puis trois. Les deux pleines, abattez
  le levier et couchez la bille sur la table : la foudre en fait trois.
- **Multibille, La fiancée** (2 billes). Abattez les trois organes, puis montez le couloir des bocaux.
- **Grand moment, Qu’elle vive !** (Battement) : un arc grimpe entre les cornes, à gauche ou à droite. Quand il touche l’anneau, le bouton
  de son côté l’envoie dans la bille. Parfois, les deux à la fois.
- **En Descente.** Missions : Le cimetière ; Des pièces détachées ; L’orage ; La fiancée ; La poursuite sur la glace. Gardien : La
  créature. Une bille à 56 puis 122 millions.
- **Final.** La banquise.

<a id="noir"></a>

## Quai numéro 13

*Film noir · 1947.*

La nuit, la pluie, un quai. Une cliente qui ment, un coffre qui garde un secret, et un homme dont on ne voit que le chapeau.

- **Mécanisme, La serrure parle.** Trois passages par la porte à tambour ou par le passage, et la serrure se laisse écouter. Lancez la
  bille sur la porte : vous entrez avec elle dans la serrure. Chaque batteur y freine un disque ; quand le cliquetis sonne creux,
  l’encoche arrive. Ouvrez les trois passages avant le retour du gardien : en Descente, l’homme au chapeau perd une étape. Ensuite, dans
  la même partie, la molette tourne seule, et un batteur l’arrête trois fois sur le trait rouge.
- **Multibille, Le casse !** (3 billes). Chaque coup sur la porte du coffre donne un chiffre de la combinaison ; du bon côté de la
  molette, la flèche rouge, il en donne deux. Au troisième, la porte s’ouvre : entrez.
- **Multibille, Descente de police** (2 billes). Éventrez les trois caisses du quai : le téléphone sonne. Vous avez trente secondes pour
  décrocher.
- **Grand moment, la serrure du coffre** (Serrure) : la bille entre dans la serrure. Chaque bouton y freine un disque ; quand le cliquetis
  sonne creux, l’encoche arrive. Trois passages à ouvrir avant le retour du gardien.
- **En Descente.** Missions : La cliente ; La filature ; Le chantage ; Le casse ; Le témoin. Gardien : L’homme au chapeau. Une bille à 32
  puis 72 millions.
- **Final.** L’homme au chapeau.

<a id="neon"></a>

## Pluie de néons

*Mégapole, niveau 0 · 2099.*

Il pleut depuis onze ans. En bas, le bouillon fume et les taxis klaxonnent ; en haut, la tour ne dort jamais. Montez.

- **Mécanisme, Le drone est libre.** Trois passages par la passerelle ou l’hologramme, et le drone descend. Lancez-lui la bille, au milieu
  : il la soulève, et vos deux batteurs le pilotent, à gauche, à droite. Cinq colis sur neuf, et la livraison est payée.
- **Multibille, Réseau ouvert !** (3 billes). Frappez les blocs du mur : trois coups en enfoncent un tout à fait, et son voisin cède avec
  lui. Passez par la brèche jusqu’au noyau, et trois billes déferlent.
- **Multibille, Par-dessus les toits** (2 billes). Chaque voyage ouvre l’étage suivant de la tour : le marché, les serveurs, puis les
  toits. Au troisième, la seconde bille arrive.
- **Grand moment, Livraison express** (Rotors) : vous pilotez le drone entre les tours. Chaque bouton lance un rotor, les deux ensemble
  font monter, aucun laisse descendre. Passez dans les anneaux.
- **En Descente.** Missions : La livraison ; Le piratage ; La course des toits ; Le marché de nuit ; Le fantôme. Gardien : La tour. Une
  bille à 32 puis 72 millions.
- **Final.** La tour s’éveille.

<a id="pixel"></a>

## Une pièce de plus

*Salle d’arcade · 1982.*

Une salle d’arcade, 1982. Une borne derrière son mur de briques, et cinq jeux qui débordent sur la moquette.

- **Mécanisme, Le serpent a faim.** Trois grands tirs lui donnent faim. La manette retient alors la bille : les batteurs tournent le
  serpent, à gauche ou à droite. Quatre pastilles, et il paie 4 millions.
- **Multibille, Trois joueurs !** (3 billes). Démolissez une colonne de briques et entrez dans la borne, ou passez par la sortie droite du
  labyrinthe. À la troisième bille, la partie se joue à trois.
- **Multibille, Niveau bonus** (2 billes). Sortez du labyrinthe par ses trois portes : elles restent allumées d’une bille à l’autre.
- **Grand moment, Dans la borne** (Battement) : les envahisseurs descendent sur deux colonnes. Frappez du bon côté quand ils arrivent sur
  leur dalle.
- **En Descente.** Missions : Le mur ; L’escadre ; Le labyrinthe ; Le serpent ; Meilleur score. Gardien : L’écran corrompu. Une bille à 36
  puis 84 millions.
- **Final.** Le dernier niveau.

<a id="venise"></a>

## Carnaval de Venise

*Sérénissime · 1757.*

Venise, 1757, une nuit de carnaval. Le Rialto retient vos billes, une gondole les promène, et l’eau monte.

- **Mécanisme, Un passager.** Trois coups de cloche appellent un passager. Sa lanterne montre un canal : quand la gondole part, batteur
  gauche pour Murano, batteur droit pour l’Arsenal. Au bon canal, la course paie 5 millions.
- **Multibille, Le carnaval !** (3 billes). Retournez les quatre masques côté or : le Rialto s’ouvre et garde la bille sous ses arcades. À
  la troisième, le carnaval commence.
- **Multibille, Sérénade à deux** (2 billes). Pendant l’acqua alta, passez le pont des Soupirs.
- **Grand moment, Sur le grand canal** (Équilibre) : le clapot couche la gondole ; les boutons la redressent. Gardez-la d’aplomb jusqu’au
  Rialto.
- **En Descente.** Missions : Le bal masqué ; L’évasion des plombs ; Le maître verrier ; La régate ; Acqua alta. Gardien : Le masque sans
  visage. Une bille à 44 puis 100 millions.
- **Final.** La nuit du rédempteur.

<a id="quichotte"></a>

## Don Quichotte

*Plaines de la Manche · 1605.*

La Manche, 1605. Un gentilhomme a trop lu. Le grand moulin emporte les billes, et le chevalier les lui envoie à la lance.

- **Mécanisme, La lance est prête.** La lice retient la bille devant Rossinante. Un batteur, et il charge : si une aile passe en bas au
  même instant, le coup porte. Après trois livres, il vaut 4 millions.
- **Multibille, Ce sont des géants !** (3 billes). Livres, charges et petits moulins font monter la folie. Pleine, les moulins se changent
  en géants pendant 40 s : visez alors le grand moulin.
- **Multibille, Alifanfaron attaque** (2 billes). Couchez les quatre moutons, puis passez la Sierra Morena.
- **Grand moment, Sus aux géants !** (Charge) : vous chargez, la lance à la main. Un bouton la lève, l’autre la baisse : pointez-la sur
  l’écu que porte l’aile. Deux coups au but sur trois passages.
- **En Descente.** Missions : La veillée d’armes ; Trente ou quarante géants ; Les deux armées ; L’armet de mambrin ; Clavilègne le
  véloce. Gardien : Le géant briarée. Une bille à 20 puis 45 millions.
- **Final.** La blanche lune.

<a id="melies"></a>

## Le Voyage dans la Lune

*Studio de Montreuil · 1902.*

Montreuil, 1902. Un studio de verre, des toiles peintes, et une Lune de plâtre qui n’aime pas qu’on la vise.

- **Mécanisme, La mèche est prête.** La trappe escamote la bille : la voilà dans le canon. Tenez un batteur pour le tourner, les deux pour
  tirer sans attendre. La Lune se dandine ; la tache de lumière montre où l’obus tombera. Deux coups sur la mèche, et l’œil paie 5
  millions.
- **Multibille, La lune éternue !** (3 billes). Chaque coup fait avancer la Lune d’un cran. Au bout du rail, elle ouvre la bouche et garde
  la bille dans sa joue. À la troisième, elle éternue tout.
- **Multibille, Le bal des sélénites** (2 billes). Trois Sélénites en fumée, et la mer s’allume : traversez-la, le bal commence.
- **Grand moment, En plein dans l’œil** (Viseur) : la bille est dans le canon. Le rond de lumière balaie la toile : un bouton arrête sa
  largeur, l’autre sa hauteur, et le coup part. Trois fois dans l’œil de la Lune.
- **En Descente.** Missions : Le congrès des savants ; Silence, on tourne ; Sous les étoiles ; La grotte aux champignons ; Amerrissage.
  Gardien : Le roi des sélénites. Une bille à 24 puis 58 millions.
- **Final.** La grande première.

<a id="calavera"></a>

## La Fête des morts

*Oaxaca · 2 novembre 1910.*

Oaxaca, la nuit du 2 novembre. On garnit l’autel, on trace un chemin de fleurs, et ceux qu’on aime reviennent manger, boire et danser.

- **Mécanisme, La catrina vous invite.** Trois musiciens frappés l’invitent. Touchez-la : elle prend la bille par la main et tourne. Un
  batteur la lâche, droit devant son bras. Le voyant allumé désigne le cavalier qu’elle attend : le crâne, l’autel ou les tambours. Bien
  lancée : 5 millions ; ailleurs, 1.
- **Multibille, La veillée !** (3 billes). Abattez les quatre offrandes au pied de l’autel : le crâne garde alors la bille. Deux billes
  allument ses yeux ; la troisième ouvre la veillée.
- **Multibille, Le château s’embrase** (2 billes). Chaque montée du château de feu lance une roue. À la troisième, il s’embrase.
- **Grand moment, Les crânes chantent** (Écho) : sur l’autel, deux crânes de sucre se donnent la réplique. Reprenez leur air, bouton
  gauche et bouton droit.
- **En Descente.** Missions : L’autel de la famille ; La comparsa ; Le château de feu ; Les monarques ; Le pain des morts. Gardien : La
  dernière danse. Une bille à 22 puis 52 millions.
- **Final.** La nuit des retrouvailles.

<a id="casino"></a>

## Rien ne va plus

*Monte-Carlo · 1913.*

Monte-Carlo, 1913. Misez avant de lancer : la bille monte l’escalier, tombe dans la roulette, et son numéro décide de la sortie.

- **Mécanisme, La martingale.** Trois fois la colonne de jetons, et elle monte jusqu’au plafond. Chaque coup double la mise ; au
  quatrième, elle vaut 4 millions.
- **Multibille, Le coffre a sauté !** (3 billes). Trois coups ouvrent la porte ; le coffre garde alors la bille. Recommencez : à la
  seconde, il saute.
- **Multibille, Chemin de fer** (2 billes). Gagnez trois mains de vingt-et-un, ou faites 21 du premier coup.
- **Grand moment, Le cylindre** (Lâcher) : la bille court sur le bord du cylindre, la roue tourne dans l’autre sens. Un bouton la laisse
  tomber : trois fois dans la case d’or.
- **En Descente.** Missions : Le système du professeur ; L’as dans la manche ; Minuit au coffre ; Le rallye de la riviera ; Une nuit de
  chance. Gardien : Le baron zéro. Une bille à 20 puis 48 millions.
- **Final.** Le drap noir.

<a id="orient"></a>

## Le Rapide d’Orient

*Paris – Constantinople · 1889.*

Gare de l’Est, 1889. Le train traverse la table : visez un wagon, la bille y monte, et vous choisissez de quel côté elle descend.

- **Mécanisme, Sous pression.** Trois passages au foyer allument la chaudière. Tourniquet et bouées font monter la pression : amenez
  l’aiguille au rouge avant qu’elle retombe.
- **Multibille, Le grand départ !** (3 billes). Trois valises font un billet. Avec un billet, la bille reste à bord ; au troisième, le
  train rend tout : grand départ.
- **Multibille, Avalanche !** (2 billes). Lancez trois fois la bille dans le tunnel de neige, depuis la plaque tournante.
- **Grand moment, Sous pression** (Battement) : vous roulez au pied des bielles. Quand la manivelle rouge passe sous la pointe d’or, le
  bouton de son côté donne la vapeur : une roue, puis l’autre, de plus en plus vite.
- **En Descente.** Missions : Le collier volé ; Bloqués par la neige ; Le retard ; La valse de vienne ; Haute pression. Gardien : L’homme
  au manteau. Une bille à 18 puis 46 millions.
- **Final.** La corne d’or.

<a id="yaga"></a>

## Baba Yaga

*Forêt profonde · il était une fois.*

Au plus profond de la forêt, une isba court sur des pattes de poule. Il faut lui parler poliment : tourne le dos aux arbres, le devant
vers moi.

- **Mécanisme, Le bouleau se penche.** Dix coups d’amanite font ployer le bouleau. Il prend la bille dans sa cime et se tend, cran par
  cran : clairière, mortier, oies. Un batteur le lâche. Au cran éclairé : 7 millions ; ailleurs, 1,5.
- **Multibille, La couvée éclôt !** (3 billes). Allumez les yeux des trois crânes : l’isba s’assoit sur la bille et la couve. Deux œufs
  l’attendent ; au troisième, tout éclôt.
- **Multibille, La nuée s’envole** (2 billes). Chaque passage du rail réveille une oie-cygne. À la troisième, la nuée s’envole.
- **Grand moment, Sur le toit de l’isba** (Équilibre) : vous voilà sur le faîte de l’isba, qui marche à grands pas. Chaque patte qui se
  pose vous jette de l’autre côté : rattrapez-vous.
- **En Descente.** Missions : Chercher du feu ; Les trois cavaliers ; Les oies-cygnes ; Le ménage de la sorcière ; La grande forêt.
  Gardien : Baba yaga. Une bille à 30 puis 72 millions.
- **Final.** L’oiseau de feu.

<a id="nuits"></a>

## Les Mille et Une Nuits

*Bagdad · la 1001e nuit.*

Bagdad, la mille et unième nuit. Shéhérazade raconte ; l’aube l’interrompt, et le conte reprend plus tard là où il s’était arrêté.

- **Mécanisme, Le vent se lève.** La rampe de gauche mène au tapis. En vol, tenez le batteur gauche ou droit pour pencher de ce côté,
  lâchez pour filer droit. Trois lanternes : chacune paie, les trois ensemble 5 millions. Deux coups sur l’œuf lèvent un vent favorable :
  tout double.
- **Multibille, Les quarante voleurs** (3 billes). Dites SÉ, SA, ME dans l’ordre : la meule roule. La caverne garde la première bille,
  puis la deuxième ; à la troisième, les quarante voleurs reviennent.
- **Multibille, Deux génies** (2 billes). C’est le troisième vœu : un compagnon.
- **Grand moment, Au-dessus de bagdad** (Vol) : le tapis file entre les coupoles. Un bouton le fait monter, l’autre descendre : cueillez
  les lanternes.
- **En Descente.** Missions : Sésame, ouvre-toi ; Sindbad et le roc ; Le cheval d’ébène ; Le tapis du prince ; Le pêcheur et le génie.
  Gardien : Le roi des génies. Une bille à 46 puis 108 millions.
- **Final.** La mille et unième nuit.

<a id="babel"></a>

## La Tour de Babel

*Anvers · 1563.*

Anvers, 1563. On bâtit une tour qui touche le ciel, et chaque tir y porte sa pierre. Au sommet, elle s’écroule ; on recommence.

- **Mécanisme, La roue vous attend.** La roue à écureuil tient la bille. Marchez : batteur gauche, batteur droit, à tour de rôle. Montée
  en moins de 2,7 s, elle vaut double ; barque vidée, 4 millions.
- **Multibille, La tour s’écroule !** (3 billes). Élevez cinq étages : la rampe va alors jusqu’au sommet. Une bille là-haut, et tout
  s’écroule.
- **Multibille, Deux équipes** (2 billes). Videz la barque en trois coups, puis passez par la roue à écureuil.
- **Grand moment, Au bout de la grue** (Équilibre) : vous montez sur une pierre, au bout de la corde. Elle se balance : poussez à
  contretemps pour la calmer. Le treuil ne tire que si elle pend droit.
- **En Descente.** Missions : Briques et bitume ; La pierre d’angle ; Que le feu prenne ; Nemrod visite le chantier ; Jusqu’aux nuages.
  Gardien : La colère du ciel. Une bille à 40 puis 95 millions.
- **Final.** Une seule langue.

<a id="pharaon"></a>

## Le Tombeau scellé

*Vallée des Rois · 1922.*

Vallée des Rois, 1922. Une tombe que personne n’a jamais ouverte, un roi dont le nom a été effacé, et une lampe à pétrole.

- **Mécanisme, La balance s’éveille.** Deux coups sur le sceau d’argile, et la balance s’éveille. Montez par la barque : votre bille pèse
  contre la plume. Le batteur gauche appuie sur le plateau gauche, le droit sur le droit. Tenez le fléau droit deux secondes et demie : 8
  millions.
- **Multibille, Le masque d’or** (3 billes). Trois couvercles, un coup chacun. Le quatrième coup trouve le masque : trois billes sortent
  de la tombe.
- **Multibille, La salle du trésor** (2 billes). Chaque dalle cède au deuxième passage. La deuxième effondrée, on tombe dans la salle du
  trésor.
- **Grand moment, La pesée du cœur** (Équilibre) : la bille roule sur le fléau d’or, sous les yeux d’Anubis. Penchez-le pour la garder au
  milieu.
- **En Descente.** Missions : La douzième marche ; Le poids du cœur ; Le soleil de midi ; Les gardiens ; Sous les dalles. Gardien : Le
  serpent de la nuit. Une bille à 60 puis 140 millions.
- **Final.** La sortie au jour.

<a id="dessau"></a>

## Point, ligne, plan

*Un tableau de Kandinsky · 1926.*

Dessau, 1926. Un tableau abstrait dont chaque forme bouge et sonne : la bille est le point, les rampes sont les lignes.

- **Mécanisme, Équilibre parfait.** La diagonale mène au grand cercle, posé sur une ligne en équilibre. Tenez un batteur : la ligne penche
  de ce côté. Passez sous la note qui brille, trois fois : 5 millions. Trois coups sur l’arc, et tout double.
- **Multibille, Fugue à trois voix** (3 billes). L’arc cache le point rouge : frappez-le, il s’écarte sept secondes, et la voie s’ouvre.
  Le point garde la première bille, puis la deuxième ; la troisième lance la fugue.
- **Multibille, Canon à deux voix** (2 billes). Rejouez la mélodie que les trois formes annoncent, dans l’ordre. Une mélodie sur deux
  lance le canon.
- **Grand moment, Composition** (Écho) : les formes jouent, rejouez-les : le cercle à gauche, le triangle à droite, et le carré des deux
  mains à la fois.
- **En Descente.** Missions : La toile blanche ; Balancement ; Tensions ; Quelques cercles ; Improvisation. Gardien : Le grand contraste.
  Une bille à 55 puis 125 millions.
- **Final.** Point, ligne, plan.
