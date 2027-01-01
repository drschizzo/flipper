# One more table?

Vingt-cinq flippers originaux dans le navigateur, et une Descente qui les relie : battez le gardien d'une table, et la bille tombe dans la
suivante.

**Jouer : https://drschizzo.github.io/flipper/** (navigateur avec WebGPU : Chrome, Edge ou Safari 26)

- **La Descente** part du Comptoir et traverse cinq tables tirées au sort, avec trois billes en tout. Entre deux tables, la bille passe dans
  la machine, et l'on y gagne des bonus.
- **Le gardien garde la clef** : battre le gardien d'une table en Descente l'ouvre pour de bon en partie libre.
- **Vingt-cinq mondes** : un Léviathan de 1900, l'Opéra de 1881, une salle d'arcade de 1982, une ville de néons en 2099… Chacun a ses
  mécanismes, ses missions, sa musique et son grand moment, où la caméra entre dans l'objet vedette.
- **Tout est fait pour ce jeu** : la physique de la bille, la lumière calculée d'avance, les images et les bruits.

## Commandes

| Touche | Action |
|---|---|
| Maj, ou ← → | Batteurs |
| Espace, ou ↓ | Tirer le lance-bille |
| Entrée | Commencer |
| F, J, ↑ | Secouer la table (gare au tilt) |
| R | Règles de la table |
| C | Changer de vue |
| P, N | Pause, musique |
| Échap | Retour au salon |

Au toucher : moitié gauche et moitié droite de l'écran pour les batteurs, en bas à droite pour le lance-bille. Un **mode léger**, au pied du
salon, soulage les téléphones modestes.

## Développer

Node 24 conseillé (la version utilisée pour la mise en ligne).

```bash
npm install
npm run dev                  # http://localhost:5310
npm test                     # toutes les tables ; TABLE=titan npm test pour une seule
npm run bake -- titan 20     # recalculer la lumière d'une table dont la géométrie ou les lampes changent
npm run build                # le site, dans dist/
```

Un envoi sur `main` lance les tests, puis met le site en ligne.

## Documentation

| Document | Pour savoir |
|---|---|
| [Design](docs/DESIGN.md) | Ce qu'est le jeu : modes, carrière, Descente, règles, principes |
| [Tables](docs/TABLES.md) | Les vingt-cinq tables et le Comptoir : mécanismes, missions, gardiens |
| [Direction artistique](docs/DIRECTION-ARTISTIQUE.md) | Image, interface, son, et la liste de contrôle visuelle |
| [Technique](docs/TECHNIQUE.md) | Architecture, physique, rendu, lumière, tests, limites connues |
| [Ajouter une table](docs/NOUVELLE-TABLE.md) | Fichiers à écrire, étapes, pièges |
| [Outils](docs/OUTILS.md) | Commandes, paramètres d'adresse, quoi relancer et quand |

Le code est dans `src/` : `physics/` (moteur), `kit/` (règles communes), `tables/` (une par dossier), `view/` (image), `ui/` (interface).

## Musique

Les airs sont des œuvres du domaine public (Satie, Joplin, Offenbach, Tchaïkovski, Holst, Grieg, Bach, Vivaldi, Debussy, Gershwin… ; liste
dans `tools/musique.mjs`), réorchestrées et rendues ici. Les **transcriptions MIDI** de départ viennent de la bibliothèque Lakh ; leurs
auteurs et leurs licences ne sont pas connus : à vérifier, ou à remplacer, avant une diffusion large. Instruments : banque
MuseScore_General (MIT) de S. Christian Collins, d'après FluidR3 de Frank Wen, adaptée par Michael Cowgill. Les fanfares
(`tools/fanfares.mjs`) et tous les bruits sont composés ici.

## Licence

[MIT](LICENSE)
