# Le Salon des flippers

Cinq flippers originaux dans le navigateur (WebGPU) : physique de bille dédiée, lumière précalculée, musique et images
faites ici, aucune ressource tierce. **Jouer : https://drschizzo.github.io/flipper/** (navigateur avec WebGPU conseillé)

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

Chaque table : six missions, un final, des multibilles, enchaînements ×2 à ×7, renvois, prime, bille en plus, tir d'adresse, tilt.

## Organisation

| Fichier | Rôle |
|---|---|
| `src/tables/<id>/plan.js` | Plan : seule source pour la physique, l'image et la lumière |
| `src/tables/<id>/look.js`, `art.js`, `live.js` | Pièces fixes, voyants et lampes ; illustration ; pièces mobiles |
| `src/tables/<id>/rules.js`, `show.js` | Règles et voyants ; afficheur, cartes et partition |
| `src/tables/list.js` | Les tables du menu |
| `src/career.js` | La carrière (la Descente) : tables ouvertes en y tombant, leçons acquises, gardiens vaincus, mission à revanche ; dans `localStorage`. `?table=<id>&libre` ouvre une table fermée |
| `src/kit/lessons.js`, `src/kit/watch.js` | L'entraînement (`?descente&stage=<id>`) : cinq leçons par table ; relevé des tirs essayés, trop courts, et des billes perdues, pour le bilan de défaite |
| `src/kit/` | Commun : meuble, plan, règles de base, voyants |
| `src/kit/descent.js`, `src/view/dive.js` | La Descente (`?descente`, ou `?descente&tour=2` pour essayer directement la nuit) : du Comptoir à la Foire, au Grand Automate, au Léviathan, au Temple du Volcan, à Titan… qui contient le Comptoir, un tour plus raide et, une fois sur deux, de nuit ; règles, puis caméra et raccord |
| `src/view/warm.js` | Programmes graphiques préparés en parallèle au chargement : sans lui, une première visite fige la page plus d'une minute |
| `src/kit/hatch.js` | La fenêtre d'une table sur la suivante, et le choix d'un bonus |
| `src/kit/act.js` | Une table de la descente est un acte : deux missions tirées parmi quatre (des tirs à réussir dans l'ordre, un certain nombre de fois), puis son gardien ; surprises en cours de partie, jauge du « tir offert ». Les missions sont décrites en tête de chaque `src/tables/*/rules.js` |
| `src/kit/toys.js`, `src/view/toys.js` | Les mécanismes qui surgissent sur le plateau : proies, canon, miroirs, griffe, tempête, apesanteur, colosse. En partie libre, en gagner trois lance la Grande Folie |
| `src/quest.js` | Panneau de la mission en cours, et bilan de fin de manche |
| `src/view/window.js` | Cette fenêtre à l'image : œil de verre, quartiers mobiles, projecteurs au pied des tirs demandés |
| `src/kit/bonus.js`, `src/view/bonus.js` | Les seize bonus de la Descente, en quatre familles (Nombre, Force, Étincelle, Garde) qui se répondent : effets et tirage, puis fenêtres noyées dans le plateau, médaillons et ressort |
| `src/view/shake.js` | Ce que les chocs font à l'image : ondes dans les pièces fixes, ressorts, décor qui balance, étincelles |
| `src/machine.js` | Une table prête à jouer ; plusieurs peuvent vivre dans la même page |
| `src/kit/clock.js` | Règles à pas fixe : même partie quelle que soit la cadence de l'écran |
| `src/physics/` | Moteur : 4 000 pas/s, formes, rampes, mécanismes, matières |
| `src/view/` | Matières, géométrie, pièces communes, salle, crayon des illustrations |
| `tools/descente.mjs [parties] [adresse] [etage3, nuit3, bonus…]` | Robot : combien passent chaque acte, en combien de temps, les étapes les plus longues |
| `tools/trous.mjs` | Trous : part des tirs directs avalés selon la vitesse, et retours vers un batteur |
| `tools/bake.mjs` | Lumière : tracé de chemins par groupe de lampes |
| `tools/tirs.mjs <id>` | Où part la bille selon l'instant de l'appui |
| `tools/endurance.mjs <id> [s]` | Parties d'un robot : billes coincées, durée, coût |

Toucher : `Flipper` dans `src/physics/shapes.js`, pente dans `src/kit/plan.js`. `?qualite=basse|moyenne|haute` règle la résolution.

## Licence

[MIT](LICENSE)
