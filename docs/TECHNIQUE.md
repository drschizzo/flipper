# Document technique

Comment le jeu est construit. Ce qu'il est, côté joueur : [DESIGN.md](DESIGN.md). Les commandes et les outils : [OUTILS.md](OUTILS.md).

## En bref

- JavaScript en modules, sans framework ni TypeScript. Une seule dépendance d'exécution : Three.js 0.187.0, version figée.
- Rendu WebGPU, matières écrites en TSL. WebGL2 n'est pas pris en charge.
- Physique écrite pour le jeu, à pas fixe, sans hasard : les mêmes appuis donnent la même partie sur tous les écrans.
- Lumière calculée d'avance par tracé de chemins, téléchargée avec la table.
- Site statique : aucun serveur, aucun compte, aucun service tiers. La progression reste dans le navigateur.

## Les couches

Du moteur de bille à la page ; il n'y a aucun cycle d'imports.

| Couche | Rôle | Dépend de |
|---|---|---|
| `src/physics/` | Moteur de bille | rien |
| `src/kit/` | Règles communes, Descente, envers, grands moments | `physics`, `career` |
| `src/tables/<id>/plan.js`, `rules.js` | Une table : sa géométrie, ses règles | `kit`, `physics` |
| `src/tables/<id>/look.js` | Ses pièces fixes, voyants et lampes | `kit`, `plan`, Three.js |
| `src/tables/<id>/art.js`, `encre.js`, `live.js`, `show.js` | Son dessin, ses pièces mobiles, son afficheur | `look`, `plan`, `view` |
| `src/view/` | Matières, pièces, caméra des chutes, décors | `kit`, `physics`, Three.js |
| `src/ui/` | Salon, règles, bilan, fil de jeu | `kit`, `career`, DOM |
| `src/audio.js`, `music.js`, `sfx.js`, `dmd.js` | Son et afficheur | |
| `src/machine.js` | Assemble une table prête à jouer | tout ce qui précède |
| `src/main.js` | Assemble une partie et la fait tourner | `machine` |
| `src/start.js` | Aiguille vers le salon ou la partie | |

La frontière importante : **physique et règles n'atteignent jamais Three.js, le DOM ni le son.** Elles tournent telles quelles sous Node,
ce qui permet aux tests et aux robots de jouer de vraies parties sans navigateur. `look.js` tourne lui aussi sous Node, pour le calcul
de la lumière.

`plan.js` est la source unique d'une table : la physique, l'image et la lumière en découlent toutes les trois.

## Du lancement à la première image

1. `index.html` charge `start.js`, qui lit l'adresse et la carrière, puis importe `ui/salon.js` ou `main.js`.
2. `main.js` établit l'itinéraire : une table, une Descente composée (`readRoute`) ou tirée au sort (`route`).
3. Il crée le moteur de rendu. `view/warm.js` prépare les programmes graphiques en parallèle ; sans lui, une première visite fige la page.
4. `pack(entry)` télécharge les fichiers de toutes les tables à la fois ; `load` les construit l'une après l'autre.
5. `Descent` (en Descente), `Conductor` (grands moments) et `Dive` (chutes) se branchent sur ces tables.
6. Tout est répété une fois derrière le rideau de chargement, pour qu'aucune image ne se fige en jeu.

Quitter une table recharge la page : c'est ce qui rend la mémoire.

## Une image

1. Chaque appui a été daté à son arrivée. Il est appliqué au pas de calcul de son instant exact, pas au début de l'image.
2. Le temps avance : `Conductor` → `Descent` (s'il y en a une) → horloge de la table.
3. La physique avance par pas de 1/4000 s, les règles par pas de 5 ms (`kit/clock.js`).
4. Les sons demandés par les règles partent, puis les pièces mobiles, voyants et caméras se mettent à jour. Une table hors champ ne met
   son image à jour qu'une fois sur huit ; sa physique continue.
5. Rendu, puis image finale : halo, réponse de film, grain. Une image trop longue est plafonnée à 50 ms de jeu.

## Physique

| Grandeur | Valeur |
|---|---|
| Pas de calcul | 1/4000 s |
| Rayon de bille | 13,5 mm |
| Masse | 80 g |
| Grille de recherche | 2 cm |
| Itérations par pas | 5 |
| Contacts suivis | 48 |

- `world.js` : le monde, les contacts, les événements (`world.emit`). `shapes.js` : murs, arcs, batteurs, lance-bille, pièces
  mobiles. `track.js` : rampes et rails. `devices.js` : trous, cibles, tourniquets, roues, grues. `materials.js` : rebond et frottement.
- Gère aussi les plateaux surélevés, l'étage inférieur et la secousse (un pendule décide du tilt).
- Une bille ne parcourt qu'environ 1 mm par pas : elle ne traverse pas les parois.
- Une bille immobile trop longtemps est d'abord relancée par les bobines, puis remplacée (`kit/game.js`).

## Règles

Une table compose ses règles par couches :

```js
WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), id)
```

| Couche | Fichier | Apporte |
|---|---|---|
| `Game` | `kit/game.js` | Billes, score, bonus, tilt, renvois, sauvetages |
| `Hatched` | `kit/hatch.js` | La fenêtre vers la table suivante |
| `ByMissions` | `kit/act.js` | En Descente : deux missions parmi cinq, puis le gardien |
| `WithEngine` | `kit/engines.js` | Le mécanisme propre à la table |
| `WithFeat` | `kit/moments.js` | L'entrée du grand moment |

Autour : `toys.js` (mécanismes qui surgissent), `mecas.js` (pièces à partager), `lessons.js`, `watch.js` et `coach.js` (entraînement),
`aims.js` (fenêtres de tir, **fichier généré** par `tools/visee.mjs`).

Trois règles à ne pas enfreindre : pas de `Math.random`, pas d'heure système, pas d'accès à l'écran dans `kit`, `physics`, `plan.js` et
`rules.js`. C'est ce qui garde les parties reproductibles.

### La Descente

`kit/descent.js` est une machine à quatre états :

| État | Ce qui se passe |
|---|---|
| `jeu` | On joue la table du moment |
| `seuil` | Gardien battu : tomber, ou rester marquer |
| `plonge` | La bille traverse la machine (`kit/guts.js`), et gagne des bonus (`kit/gifts.js`) |
| `monte` | Retour en haut |

Toutes les tables de l'itinéraire sont chargées dès le départ et restent en mémoire : la chute est continue, sans écran de chargement.

### Les grands moments

`Conductor` (`kit/moment.js`) arrête les tables, fait jouer la scène, puis les reprend. Il y a douze façons de jouer : onze dans
`kit/feats.js`, et la serrure dans `kit/lock.js`. `kit/moments.js` dit laquelle chaque table utilise ; les décors sont dans
`view/moments/` (la serrure dans `view/lock.js`).

## Lumière

`tools/bake.mjs` lance un tracé de chemins sur la géométrie réelle de la table, avec trois rebonds, séparément pour quatre groupes de
lampes : salle, général, bouées, ambiance. Le jeu dose ces groupes en direct : la table s'éteint, clignote ou change d'humeur sans recalcul.

| Fichier de `public/bake/<id>/` | Contenu |
|---|---|
| `plateau.lum` | Lumière du plateau : 416 × 856 points par groupe |
| `pieces.lum` | Lumière des pièces fixes, portée par leurs sommets |
| `table.json` | Dimensions, comptes de sommets, signature de la géométrie |

`view/lumiere.js` compresse et relit ces fichiers, à 0,4 % près. En développement, le jeu compare la signature à la géométrie et refuse de
démarrer si elle a changé. En production il ne compare que le nombre de sommets, mais `npm test` vérifie la signature
de chaque table avant la mise en ligne. Une **lampe** déplacée n'entre pas dans la signature : penser à relancer le calcul.

## Rendu

- `machine.js` soude les pièces fixes par famille de matière, pour dessiner une table en peu d'appels. La couleur et la lumière sont
  portées par les sommets.
- `view/stage.js` : pièces mobiles et billes. Chaque bille reflète la table par sa propre caméra, à tour de rôle entre les images.
- `view/materials.js` : les matières. **Leurs réglages sont partagés entre les tables** ; `machine.wear()` y installe ceux de la table à
  dessiner. Tout nouveau dessin doit passer par là, sous peine d'être éclairé par les lampes d'une autre table.
- `view/bakery.js` : textures calculées par la carte graphique au chargement.
- `view/dive.js` : la table du dessous, vue par la fenêtre, puis le raccord de la chute.
- `view/warm.js` s'appuie sur une fonction interne de Three.js : à revérifier à chaque changement de version.

Nombre de points calculés par image, selon `?qualite=` :

| Haute (défaut) | Moyenne | Basse | Mode léger |
|---|---|---|---|
| 3,4 M | 2,1 M | 1,2 M | 0,75 M, puis jusqu'à 0,3 M si la cadence baisse |

Le **mode léger** (`view/regime.js`, `view/image.js`) retire les reflets filmés et le halo, et réduit les textures. Éteint, le rendu
complet n'est en rien modifié.

## Son

- `sfx.js` calcule tous les bruits mécaniques au chargement ; aucun n'est un enregistrement.
- `audio.js` mélange trois voies : mécanique, musique, fanfares.
- `music.js` lit les boucles en Opus, en garde sept décodées au plus et prépare celles que la table demandera bientôt. Si un fichier manque,
  un orchestre de synthèse prend le relais.

## Ce que le navigateur garde

| Clef `localStorage` | Contenu |
|---|---|
| `salon.carriere` | La carrière : tables rencontrées, gardiens battus, leçons, marques (version 2) |
| `descente.record`, `descente.essai` | Records de la Descente |
| `<id>.record` | Record d'une table |
| `salon.leger`, `salon.fenetre` | Mode léger, plein écran |

Sans stockage (navigation privée), le jeu fonctionne et toutes les tables sont ouvertes.

## Poids et mémoire

Téléchargements, avant compression par l'hébergeur :

| Parcours | Code | Lumière | Musique |
|---|---|---|---|
| Salon | 0,18 Mo | – | – |
| Une table, les 8 premières secondes | 1,3 Mo | 4,4 Mo | 2,5 Mo |
| Descente de six tables | 1,9 Mo | 24,7 Mo | à la demande |

Mémoire graphique comptée par Three.js, mesurée sur un Mac M1 Max :

| Une table | Trois tables | Six tables | Six tables, mode léger |
|---|---|---|---|
| 309 Mo | 929 Mo | 1 675 Mo | 775 Mo |

`public/` pèse environ 210 Mo, lumière et musique pour moitié chacune. Un nouveau calcul complet de la lumière ajoute environ 100 Mo à
l'historique Git : mieux vaut regrouper ces calculs.

## Tests

`npm test` lance 450 tests sous Node, en un peu plus d'une minute ; `TABLE=<id> npm test` se limite à une table. Ils couvrent la physique,
les règles, la carrière, la géométrie, la fraîcheur de la lumière et l'indépendance à la cadence de l'écran. `test/contrat.test.js` fixe ce que toute table doit tenir
pour servir d'étage dans n'importe quelle Descente ; `test/pilotes.js` contient un robot par façon de jouer un grand moment.

Le rendu, le son et le démarrage dans un navigateur **ne sont pas testés automatiquement** : ils se vérifient à l'œil.

## Mise en ligne

Un envoi sur `main` déclenche `.github/workflows/pages.yml` : installation, tests, build, puis GitHub Pages. Un test rouge bloque la mise en
ligne. Le build utilise des chemins relatifs : il fonctionne depuis n'importe quel dossier.

## Pannes

`ui/panne.js` affiche un message et un bouton « Recharger » quand on ne peut plus jouer : morceau du jeu ou lumière introuvable, WebGPU
absent ou sans carte graphique, carte perdue en cours de partie. Quand la page est masquée, le son est suspendu ; il reprend au retour.

## Limites connues

- **Pause** : les touches pressées pendant la pause sont rejouées à la reprise.
- **Carrière abîmée** : un enregistrement incomplet n'est pas réparé et peut laisser le salon vide.
- **Mémoire** : une longue Descente demande beaucoup pour un téléphone.
- **Lampes déplacées** : les tests arrêtent une géométrie modifiée sans recalcul de la lumière, mais pas une lampe déplacée.
