# Le Salon des flippers

Vingt-cinq flippers originaux dans le navigateur (WebGPU) : physique de bille dédiée, lumière précalculée, musique et images
faites ici, sauf la musique d'ambiance (voir « Musique »). **Jouer : https://drschizzo.github.io/flipper/** (navigateur avec WebGPU conseillé)

```bash
npm install
npm run dev                  # http://localhost:5310 : le salon ; Échap y ramène
npm test                     # toutes les tables ; TABLE=titan npm test pour une seule
npm run bake -- titan 20     # à relancer pour une table dont la géométrie ou les lampes changent (environ une minute)
```

| Table | Ce qui n'appartient qu'à elle |
|---|---|
| **Le Léviathan** (1900) | kraken à trois tentacules, second plateau sous un hublot, sous-marin à trois billes, grue du port |
| **Minuit à la foire** (1931) | grande roue qui emporte les billes, tour-toboggan, stand de canards mobiles, plateau tournant |
| **Le Grand Automate** (1889) | étage à deux batteurs et trois cloches, balancier devant le cœur, horloge que les tirs font avancer |
| **Cap sur Titan** (1957) | trou noir où la bille tourne avant de tomber, fusée qui la rend à la verticale, champ d'astéroïdes |
| **Le Temple du Volcan** (1936) | pont-levis à abattre, rail en spirale qui garde trois billes jusqu'à l'éruption, serpent qui crache la bille au signal du joueur |
| **La Nuit étoilée** (1889) | trois tourbillons de ciel que les batteurs retournent, onze étoiles à allumer, cyprès qui barre la rue, lune qui garde les billes |
| **La Grande Vague** (1831) | lame qui prend la bille et la jette du haut de sa crête, trois barques à charger, houle qui incline le plateau, mont Fuji |
| **Le Jardin des délices** (vers 1500) | triptyque dont les volets ferment l'Éden ou l'enfer, fraise géante à pousser, prince-oiseau, harpe |
| **Le Fantôme de l'Opéra** (1881) | orgue à cinq tuyaux, lustre qui descend puis tombe, rideau de scène, barque sur le lac |
| **Le Terrier du lapin** (1865) | tasses tournantes, cartes-gardes, chat qui s'efface jusqu'au sourire, croquet, montre |
| **La Créature** (1818) | bobines à charger, table d'opération hissée dans l'orage, levier à couteaux, aimant à arc |
| **Quai numéro 13** (1947) | coffre à combinaison, porte à tambour, métro aérien, projecteur ; tout en noir et blanc, et un rouge |
| **Pluie de néons** (2099) | ascenseur à trois étages, aiguillage, mur de données à percer, drone à piloter à deux batteurs |
| **Une pièce de plus** (1982) | mur de neuf briques, escadre qui descend, labyrinthe à aiguilles, serpent à diriger, borne à écran animé |
| **Carnaval de Venise** (1757) | gondole dont on choisit le canal, Rialto en rampe, masques qui se retournent, acqua alta |
| **Don Quichotte** (1605) | grand moulin dont les ailes cueillent la bille et la jettent, joute à la lance, auberge, moutons à disperser |
| **Le Voyage dans la Lune** (1902) | canon que l'on pointe aux batteurs vers l'œil d'une Lune qui avance sur son rail, parapluie, manivelle à pellicule |
| **La Fête des morts** (1910) | crâne de sucre qui mâche et recrache, Catrina qui fait valser la bille, autel aux offrandes, étage à deux batteurs, château de feu |
| **Rien ne va plus** (1913) | roulette où la bille tourne et hésite, vingt-et-un au sabot, coffre-fort, bandit manchot, grand escalier |
| **Le Rapide d'Orient** (1889) | train à vapeur qui traverse le plateau et emporte la bille, plaque tournante à trois voies, valises, avalanche |
| **Baba Yaga** (conte) | isba sur pattes de poule qui se tourne, marche et couve la bille, bouleau-catapulte, mortier volant, oies-cygnes |
| **Les Mille et Une Nuits** (la 1001e) | tapis volant que l'on penche, lampe à frotter et trois vœux, caverne à mot de passe, contes interrompus à l'aube |
| **La Tour de Babel** (1563) | tour qui monte d'un étage à force de tirs puis s'écroule, roue à écureuil, barque de briques, port d'Anvers |
| **Le Tombeau scellé** (1922) | balance où la bille pèse contre une plume, cercueils emboîtés, escalier à désensabler, miroirs, scarabée |
| **Point, ligne, plan** (1926) | cercle qui roule sur une ligne en équilibre, pendule, mélodie des trois formes, grille qui rejoue la partition du joueur |

Chaque table a aussi son mécanisme, qui change ce que l'on fait de la bille : **écluse** qui se remplit sous elle (Léviathan), **train
fantôme** qui l'emporte au batteur du haut (Foire), **aiguille** qui la fait tourner et d'où on la lâche (Automate), **amarrage** d'une bille
à percuter avec une autre (Titan), **totem** dont la face choisit ce que paiera le temple (Volcan).

Six sceaux de nature différente (missions, super jackpot, second multibille, mécanisme, adresse, Grande Folie) mènent au final, ou bien les
six missions. Un même tir paie le jackpot et avance la mission. Les règles complètes de chaque table se lisent en jeu (**R**) et au salon.

Chaque table : six missions, un final, des multibilles, enchaînements ×2 à ×7, renvois, prime, bille en plus, tir d'adresse, tilt.

Une **Descente** part toujours du Comptoir, puis enchaîne cinq tables tirées au sort, de la plus simple à la plus retorse, dont trois à
conquérir tant qu'il en reste. **Le gardien garde la clef** : toute table se prête pour une bille ; y tomber ouvre son entraînement ; battre
son gardien en Descente la donne pour de bon, même si l'on perd ensuite. Les tables moyennes entrent au tirage après trois clefs, les plus
retorses après huit. La table qui vous bat revient au tirage suivant ; après deux défaites de suite, elle passe son tour.

Deux tables ouvertes suffisent pour **composer** sa Descente au salon : de deux à huit tables, et une seule proie (une table rencontrée,
gardien debout), tout en bas (`?descente&route=opera,foire,noir`). Trois marques se frappent sur le tablier : la clef, le gardien battu
de nuit, le final gagné.

**L'envers du flipper** : d'une table à l'autre, la bille traverse la machine. Les batteurs y sont deux aimants, et c'est là que se
gagnent les bonus : deux bobines traversées en allument deux, on passe dans l'un ou l'autre ; trois fois de suite. Un choc contre une
cloison fait lâcher le dernier. Ils valent pour la table suivante seulement : Jumelle, Points ×2, Foudre, Renvoi, Ressort. Un parcours
parfait rend une bille ; plus on est bas, plus on tombe vite. Règles dans `src/kit/guts.js` et `src/kit/gifts.js`, image dans
`src/view/guts*.js`.

**Les grands moments** : chaque table en a un, dans son objet vedette. Une fois par partie, l'objet prend la bille et la caméra y entre
avec elle : la serrure du coffre, le train fantôme, le rouleau de la grande vague, le cylindre de la roulette… On y joue dix à quinze
secondes, autrement, avec les deux mêmes boutons. Réussi, il coûte une étape au gardien de la table ; manqué, la bille revient en jeu.
Les tables s'arrêtent pendant ce temps. Douze façons de jouer (`src/kit/feats.js`, et la serrure dans `src/kit/lock.js`) ; ce que chaque
table en fait, par où l'on y entre et ses textes : `src/kit/moments.js` ; un décor par table dans `src/view/moments/`.

## Organisation

| Fichier | Rôle |
|---|---|
| `src/tables/<id>/plan.js` | Plan : seule source pour la physique, l'image et la lumière |
| `src/tables/<id>/look.js`, `art.js`, `live.js` | Pièces fixes, voyants et lampes ; illustration ; pièces mobiles |
| `src/tables/<id>/encre.js` | Le dessin imprimé de la table : bois nu et cinq encres, bas de table, rails, cadre et compteur. Il remplace celui d'`art.js` ; le Comptoir n'en a pas |
| `src/view/maison.js`, `src/view/serigraphie.js`, `src/view/lettres.js` | Ce que toutes les tables imprimées ont en commun ; l'imprimeur ; l'alphabet |
| `src/view/nid.js`, `tools/decor.mjs`, `tools/pochoirs.js` | Autour de la table : un panneau de bois peint au pochoir au motif de chacune, photographié deux fois (`public/decors`). `node tools/decor.mjs [table…]` après avoir changé un motif ou une encre |
| `src/view/compteur.js`, `src/view/marquise.js` | Le compteur : bloc à tambours en volume ; ce que projette son verre dépoli |
| `src/tables/<id>/rules.js`, `show.js` | Règles et voyants ; afficheur, cartes et partition |
| `src/tables/list.js` | Les tables, leur rang, le tirage d'une Descente (`route`) et l'itinéraire composé (`thread`, `readRoute`) |
| `src/career.js` | La carrière (la Descente) : tables rencontrées, conquises, leçons acquises, marques, table qui vous a battu ; dans `localStorage`. `&libre` passe outre (table ou itinéraire), `&essai` prête une table pour une bille |
| `src/kit/lessons.js`, `src/kit/watch.js` | L'entraînement (`?descente&stage=<id>`) : cinq leçons par table ; relevé des tirs essayés, trop courts, et des billes perdues, pour le bilan de défaite |
| `src/kit/` | Commun : meuble, plan, règles de base, voyants |
| `src/kit/descent.js`, `src/view/dive.js` | La Descente (`?descente`, ou `?descente&tour=2` pour essayer directement la nuit) : du Comptoir de table en table, jusqu'à la dernière… qui contient le Comptoir, un tour plus raide et, une fois sur deux, de nuit ; règles, puis caméra et raccord |
| `src/kit/descent.js` (`fund`, `arrive`, `settle`), `src/kit/act.js` (`earn`, `stay`, `overtime`) | Trois billes pour toute la Descente ; chaque table en rend deux, à deux scores faits sur elle (`balls` dans ses règles). Gardien battu, on tombe ou l'on reste pour la bille suivante. Réglage : `node tools/descente.mjs 16 0.6 carriere` ; part des premiers gardiens battus, table par table : `… 12 0.6 gardiens` |
| `src/view/regime.js`, `src/view/image.js` | Mode léger, choisi au pied du salon (`&leger=1` ou `&leger=0` pour comparer) : sans reflets filmés ni halo, textures réduites, image qui s'allège si la cadence baisse. Éteint, les programmes graphiques sont ceux du rendu complet, à l'identique |
| `src/view/warm.js` | Programmes graphiques préparés en parallèle au chargement : sans lui, une première visite fige la page plus d'une minute |
| `src/kit/hatch.js` | La fenêtre d'une table sur la suivante |
| `src/kit/act.js` | Une table de la descente est un acte : deux missions tirées parmi cinq (des tirs à réussir dans l'ordre, un certain nombre de fois), puis son gardien ; surprises en cours de partie, jauge du « tir offert ». Les missions sont décrites en tête de chaque `src/tables/*/rules.js` |
| `src/kit/toys.js`, `src/view/toys.js` | Les mécanismes qui surgissent sur le plateau : proies, canon, miroirs, griffe, tempête, apesanteur, colosse. En partie libre, en gagner trois lance la Grande Folie |
| `src/kit/engines.js`, `src/view/engines.js` | Le mécanisme propre aux cinq premières tables ; les suivantes portent le leur dans leur dossier |
| `src/kit/mecas.js` | Mécanismes à partager : rotor, nacelle, porte, tourbillon |
| `test/contrat.test.js` | Ce qu'une table doit tenir pour être un étage de n'importe quelle Descente |
| `src/kit/coach.js`, `src/kit/aims.js`, `src/view/aim.js` | Aide au tir de l'entraînement : zone éclairée sur le batteur, trois tops, verdict en millisecondes. `aims.js` est écrit par `tools/visee.mjs` : à relancer si une rampe, un trou ou un batteur bouge |
| `src/ui/fil.js`, `src/ui/rail.js` | L'interface de jeu : une cage de fils laqués, en volume, qui vibre avec la table ; un voyant par étape, les billes qui restent posées sur un lance-bille |
| `src/ui/objets.js`, `tools/objets.mjs` | La bille, les voyants, le lance-bille et la plaque du salon, photographiés une fois (`public/objets`) |
| `tools/police.py` | La police des menus (`public/police`), tirée des tracés de `view/lettres.js` (fontTools et brotli requis) |
| `src/ui/salon.js`, `src/ui/puits.js`, `src/ui/releve.js` | Le salon : les tables l'une sous l'autre, chacune nommée sur une plaque à ses couleurs (`src/ui/teintes.js`), et le relevé en 3D qui se décolle de la photo ; `src/ui/pose.js` est la caméra commune |
| `src/ui/epure.js` | Le plan d'une table au trait, tiré de sa géométrie physique ; sert aux règles, au salon et au bilan |
| `src/ui/regles.js`, `src/ui/notice.js` | Les règles : les nombres viennent des règles jouées, les explications de `notice.js` |
| `src/sfx.js`, `src/audio.js`, `src/music.js`, `src/kit/airs.js` | Bruits mécaniques calculés au chargement ; mélange ; lecture des boucles |
| `src/view/window.js` | Cette fenêtre à l'image : œil de verre, quartiers mobiles, projecteurs au pied des tirs demandés |
| `src/kit/gifts.js`, `src/view/bonus.js` | Les cinq bonus de la Descente, gagnés dans l'envers du flipper ; médailles du tablier, ressort, et fenêtres des attractions d'une table jouée seule |
| `src/kit/moment.js`, `src/kit/moments.js`, `src/kit/feats.js` | Les grands moments : ce qui arrête les tables et les reprend ; celui de chaque table ; les façons de jouer. `test/pilotes.js` : un robot par façon |
| `src/view/moments/`, `src/view/lock.js`, `src/kit/lock.js` | Leur image : le théâtre commun (`stage.js`), les matières (`stuff.js`), un décor par table ; et la serrure du coffre, à part |
| `src/view/shake.js` | Ce que les chocs font à l'image : ondes dans les pièces fixes, ressorts, décor qui balance, étincelles |
| `src/machine.js` | Une table prête à jouer ; plusieurs peuvent vivre dans la même page |
| `src/kit/clock.js` | Règles à pas fixe : même partie quelle que soit la cadence de l'écran |
| `src/physics/` | Moteur : 4 000 pas/s, formes, rampes, mécanismes, matières |
| `src/view/` | Matières, géométrie, pièces communes, salle, crayon des illustrations |
| `tools/descente.mjs [parties] [adresse] [etage3, nuit3, bonus…]` | Robot : combien passent chaque acte, en combien de temps, les étapes les plus longues |
| `tools/trous.mjs` | Trous : part des tirs directs avalés selon la vitesse, et retours vers un batteur |
| `tools/bake.mjs` | Lumière : tracé de chemins par groupe de lampes |
| `tools/tirs.mjs <id>` | Où part la bille selon l'instant de l'appui |
| `tools/visee.mjs`, `tools/coach.mjs` | Fenêtres de visée de chaque tir depuis une bille calée ; puis un robot qui n'appuie qu'au top |
| `tools/engins.mjs` | Où mènent les mécanismes : heures de l'aiguille, saut du train, capsule percutée |
| `tools/photos.mjs [table…]` | Photos du salon, détourées, toutes de la même caméra (serveur de développement et Chrome requis). À relancer si une table change d'aspect |
| `tools/musique.mjs`, `tools/fanfares.mjs` | Rendu des boucles et des fanfares en Opus |
| `tools/endurance.mjs <id> [s]` | Parties d'un robot : billes coincées, durée, coût |

Toucher : `Flipper` dans `src/physics/shapes.js`, pente dans `src/kit/plan.js`. `?qualite=basse|moyenne|haute` règle la résolution.

## Musique

Les airs sont des œuvres du domaine public (Satie, Joplin, Offenbach, Tchaïkovski, Holst, Grieg, Bach, Vivaldi, Debussy, Gershwin…, liste dans `tools/musique.mjs`),
réorchestrées et rendues ici. Les **transcriptions MIDI** de départ viennent de la bibliothèque Lakh ; leurs auteurs et leurs licences ne
sont pas connus. À vérifier, ou à remplacer, avant une diffusion large. Instruments : banque MuseScore_General (MIT) de S. Christian
Collins, d'après FluidR3 de Frank Wen, adaptée par Michael Cowgill. Les fanfares (`tools/fanfares.mjs`) et tous les bruits sont composés ici.

## Licence

[MIT](LICENSE)
