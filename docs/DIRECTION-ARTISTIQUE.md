# Direction artistique

Ce à quoi le jeu ressemble, ce que l'on entend, et les règles qui gardent vingt-cinq tables différentes dans la même maison.

## L'intention

Le joueur est **dans la machine**. Chaque table y est encastrée, imprimée par le même imprimeur, et l'on voit entre deux tables le bois, les
bobines et les câbles qui les font marcher. Même l'interface est un objet de la machine : rail de fils, compteur à tambours, plaques émaillées.

Le Comptoir fait exception : c'est un flipper de café, dans la salle d'un café, et le voyage commence là.

## L'impression : bois nu et cinq encres

Un plateau est du bois et cinq encres, posées une passe après l'autre, sans dégradé (`src/view/serigraphie.js`).

- Chaque table choisit **ses** cinq encres, dont une très sombre (`nuit`) et une très claire.
- **Une seule grande idée** par plateau, lisible de loin : des ronds dans l'eau, une main de cartes, un œil recousu.
- Les encres sont décalées de quelques dixièmes de millimètre : ce liseré de bois distingue un imprimé d'une image.
- Un voyant éteint est du papier, allumé une ampoule. Le **rouge** est réservé à l'attention et aux rampes.
- Les lettres viennent d'un alphabet dessiné pour le jeu (`src/view/lettres.js`), le même sur les plateaux, le compteur et les menus.
- Autour des batteurs, pas de damier fin ni de rond de la taille de la bille : ils la cachent.

Le dessin imprimé de chaque table est dans son `encre.js` ; les éléments communs (bague d'ampoules, étiquettes, couloirs, tablier, cartes),
dans `src/view/maison.js`.

## Autour de la table

Un panneau de bois sombre, peint au pochoir au motif de la table, légèrement flou. Il **accompagne** la table et ne lui dispute pas le
regard : pas de pièce de machine répétée d'une table à l'autre, pas de détail net. Il s'éclaire avec la table quand on marque.

## Volume, matière, lumière

- Les pièces ont des biseaux qui accrochent la lumière, de l'usure, des rayures. Jamais de boîte ni de cylindre nus.
- La lumière rebondit vraiment : elle est calculée d'avance par tracé de chemins, pour quatre groupes de lampes que le jeu mélange.
- Les billes et le vernis reflètent la table réelle.
- Un choc se voit : plaques et rampes tremblent, le décor balance, quelques étincelles partent. La physique n'en sait rien.
- Aucune image tierce : motifs, textures et pièces sont dessinés par le code ; les photos du dépôt sont prises par le jeu lui-même.

**La bille reste toujours ce que l'on voit en premier.** C'est l'arbitre de tout conflit entre le décor et le jeu.

## De jour, de nuit

La nuit (un tour sur deux en Descente), les plafonniers s'éteignent, les lampes baissent, et les enseignes prennent le relais. Un
liseré froid détache la bille du noir.

## L'interface

| Élément | Ce qu'il est | Fichier |
|---|---|---|
| Compteur | un bloc en volume : tôle laquée, tambours éclairés, annonces projetées sur verre dépoli | `src/view/compteur.js`, `src/view/marquise.js` |
| Rail | une cage de fils qui vibre quand la bille cogne ; un voyant par étape | `src/ui/fil.js`, `src/ui/rail.js` |
| Salon | les tables photographiées par une même caméra, l'une sous l'autre, nommées sur des plaques | `src/ui/salon.js`, `src/ui/puits.js` |
| Relevé, épure | le plan de la table au trait, tiré de sa géométrie physique | `src/ui/releve.js`, `src/ui/epure.js` |

Un élément affiché doit sembler être un **objet** : volume, matière, lumière. Jamais un aplat posé sur l'image. Chaque table teinte son
rail et son cadre de deux de ses encres (`rails` dans `encre.js`, recopiées dans `src/ui/teintes.js`, qu'un test compare).

## Le son

- **La mécanique d'abord.** Chaque bruit (bobine, contre-pente, cible, bois, fil, verre) est synthétisé en plusieurs prises au chargement
  (`src/sfx.js`) ; aucun échantillon enregistré. Le roulement suit la vitesse de la bille et la surface.
- **Trois bus** : mécanique, musique, fanfares. La musique s'efface devant un grand coup.
- **La musique** : des œuvres du domaine public, réorchestrées pour chaque table. Chaque table a au moins cinq airs : calme, mission,
  multibille, final, et une version boîte à musique, que l'on entend monter de la table du dessous quand la fenêtre s'ouvre.
- En attendant qu'un air soit chargé, un petit orchestre synthétisé joue la partition de la table (`songs` dans `show.js`).
- **Le silence compte** : sur le seuil et porte fermée, la musique s'arrête.

L'origine des partitions et leur licence sont décrites dans le [README](../README.md#musique).

## Mode léger

Pour les téléphones modestes : ni reflets filmés, ni halo, textures réduites, image qui s'allège si la cadence baisse. **Le mode normal
n'en est jamais modifié** : toute différence passe par `frugal` (`src/view/regime.js`), et les programmes graphiques du rendu complet
restent identiques.

## Liste de contrôle d'une table

- [ ] On reconnaît la table à sa silhouette imprimée, en petit, dans le salon.
- [ ] La bille reste visible partout, surtout près des batteurs.
- [ ] Les noms des tirs se lisent à la distance de jeu.
- [ ] L'objet vedette est une vraie pièce, animée, qu'aucune autre table ne possède.
- [ ] Aucune pièce n'en traverse une autre, au repos comme en mouvement.
- [ ] De nuit et en mode léger, la table reste lisible.
