# Outils et commandes

Les fichiers calculés sont versionnés : pour **jouer** ou modifier une règle, aucun outil n'est nécessaire. On les relance quand ce dont ils
dépendent change.

## Au quotidien

| Commande | Effet |
|---|---|
| `npm run dev` | serveur de développement, http://localhost:5310 (port fixe) |
| `npm test` | tous les tests, environ une minute et quart |
| `TABLE=titan npm test` | limite les tests par table à celle-ci |
| `npm run build` | construit le site dans `dist/` |

## Quoi relancer, et quand

| Ce qui change | À relancer | Écrit |
|---|---|---|
| géométrie ou lampes d'une table | `npm run bake -- <id>` | `public/bake/<id>/` |
| rampe, trou, batteur, physique | `node tools/visee.mjs [id…]` | `src/kit/aims.js` |
| motif au pochoir ou encre | `node tools/decor.mjs [id…]` | `public/decors/` |
| aspect d'une table | `node tools/photos.mjs [id…]` | `public/vignettes/` |
| bille, voyants ou lance-bille de l'interface | `node tools/objets.mjs` | `public/objets/` |
| tracés de `src/view/lettres.js` | `python3 tools/police.py` | `public/police/` |
| airs, orchestration | `node tools/musique.mjs …` | `public/musique/`, `src/kit/airs.js` |
| fanfares | `node tools/fanfares.mjs …` | `public/musique/`, `src/kit/fanfares.js` |

`decor`, `photos`, `objets` et `cadence` demandent le serveur de développement et Google Chrome. La variable `CHROME` donne son chemin s'il
n'est pas à sa place habituelle sur macOS. `musique` et `fanfares` demandent des données extérieures au dépôt (partitions MIDI, banque
d'instruments, `spessasynth_core`), et `police` les paquets Python fontTools et brotli : l'en-tête de chaque outil dit lesquels.

## Mesurer le jeu

| Outil | Question |
|---|---|
| `tools/tirs.mjs <id>` | quels tirs sont possibles, et avec quelle marge ? |
| `tools/trous.mjs [id…]` | les trous avalent-ils les tirs directs, et la bille rendue est-elle jouable ? |
| `tools/engins.mjs` | où mènent les mécanismes des premières tables ? |
| `tools/endurance.mjs <id> [s] [adresse]` | parties d'un robot : billes coincées, durée, coût |
| `tools/descente.mjs [parties] [adresse] [départ]` | combien passent chaque acte, en combien de temps ? |
| `tools/coach.mjs` | l'aide au tir dit-elle vrai ? |
| `tools/cadence.mjs [route] [photos]` | combien coûtent une image et le chargement ? |

`adresse` va de 0 à 1 ; 0,6 sert de joueur moyen. Le robot dégrossit un réglage, il ne remplace pas une vraie partie. Réglage courant de la
Descente :

```bash
node tools/descente.mjs 16 0.6 carriere
```

Part des premiers gardiens battus, table par table :

```bash
node tools/descente.mjs 12 0.6 gardiens
```

## Paramètres d'adresse

| Paramètre | Effet |
|---|---|
| `?table=<id>` | une table seule |
| `&libre` | passe outre la carrière (table ou itinéraire) |
| `&essai` | une bille, pour voir |
| `?descente` | la Descente |
| `&route=opera,foire,noir` | itinéraire choisi |
| `&stage=<id>` | entraînement sur cette table |
| `&tour=2` | chaque partie commence en tombant dans ce tour (2 : la nuit) |
| `&leger=1`, `&leger=0` | force ou refuse le mode léger |
| `&qualite=basse`, `moyenne`, `haute` | nombre de pixels calculés |
| `&vue=0`, `1`… | point de vue de départ |

En jeu, **I** affiche les mesures (images par seconde, physique, processeur). La console donne accès à l'objet `jeu`.

## Film de présentation

`tools/film/` produit les vidéos de présentation à partir du jeu (prises, son, montage) ; ses sorties vont dans `film/`, hors du dépôt.
