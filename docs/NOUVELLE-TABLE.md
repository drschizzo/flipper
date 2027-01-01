# Ajouter une table

Une table est un dossier, `src/tables/<id>/`. Elle doit pouvoir servir d'étage dans n'importe quelle Descente : `test/contrat.test.js` dit
exactement ce que cela demande. Prendre pour modèle une table récente, par exemple `src/tables/vague/`.

## Les fichiers

| Fichier | Contenu | Exporte |
|---|---|---|
| `plan.js` | la géométrie : **seule source** pour la physique, l'image et la lumière | `build()`, `TROUS` (trous visés), `opening(table)` (état ouvert, pour les mesures) |
| `rules.js` | les règles | `RULES`, `ACT`, `ENGINE`, `NOTICE`, `Game` |
| `look.js` | pièces fixes, voyants, lampes ; **doit tourner sous Node** | `build`, `INSERTS`, `LAMPS`, `FLIPPER`… |
| `live.js` | pièces mobiles | `live(stage)`, qui rend une fonction appelée à chaque image ; `face` |
| `art.js` | illustration de base | `art`, `plastics`, `FONT` |
| `encre.js` | le dessin imprimé, qui remplace celui d'`art.js` | `art`, `plastics`, `HEX`, `rails`, `apronInk`, `cardsInk`, `INSERTS`, `live`… |
| `show.js` | animations de l'afficheur, cartes, partition de secours | `SCENES`, `attract`, `cards`, `songs` |
| `figures.js` | les attractions à l'image (proies, colosse) | `figures` |
| `index.js` | rassemble le tout ; vues et couleurs propres | `VIEWS`, `TOP`, `motif`… |

Ce qu'exporte `encre.js` est posé par-dessus `index.js` au chargement.

## Les étapes

1. **Le plan.** Partir de `new Plan()` et de `p.bottom()` (meuble, couloirs, contre-pentes et batteurs communs), puis poser parois, rampes,
   cibles et trous. Mètres ; x vers la droite, y vers le fond. Percer la fenêtre avec `well(p, …)`, poser le mécanisme dans `p.engine`, et
   donner une place à chaque tir qui n'a pas de forme à lui dans `p.places`.
2. **L'inscrire** dans `src/tables/list.js` : `id`, `rang` (1 à 3), `scene`, titre, sous-titre, texte.
3. **Vérifier les tirs** : `node tools/tirs.mjs <id>` donne la marge de chacun, `node tools/trous.mjs <id>` la part de tirs avalés.
4. **Les règles.** Une classe qui hérite, dans cet ordre, de :

   ```js
   class Game extends WithFeat(WithEngine(ByMissions(Base, ACT), ENGINE), '<id>') {}
   ```

   - `RULES` : six missions de partie libre (`modes`), deux multibilles au moins, le final, le registre des sceaux (`ledger`) ;
   - `ACT` : cinq missions, un gardien, quatre attractions au moins dont le colosse, cinq leçons, deux paliers de bille (`balls`), la
     sortie (`dare`) ;
   - `ENGINE` : ce qui réveille le mécanisme, combien de fois, pour combien de temps ;
   - `NOTICE` : les explications de la page de règles. Les nombres n'y sont recopiés que s'ils ne se lisent pas dans les règles.
5. **Le grand moment** : une entrée dans `FEATS` (`src/kit/moments.js`) et un décor dans `src/view/moments/<id>.js`.
6. **L'image** : `look.js`, puis `live.js`, puis `encre.js`. Ajouter ses deux teintes à `src/ui/teintes.js` et son motif à `tools/pochoirs.js`.
7. **Ce qui se calcule**, dans cet ordre (voir [OUTILS.md](OUTILS.md)) :

   ```bash
   npm run bake -- <id>
   ```

   ```bash
   node tools/visee.mjs <id>
   ```

   ```bash
   node tools/decor.mjs <id>
   ```

   ```bash
   node tools/photos.mjs <id>
   ```

   Puis la musique et les fanfares (`tools/musique.mjs`, `tools/fanfares.mjs`).
8. **Tester** : `TABLE=<id> npm test`, puis tout `npm test`.
9. **Équilibrer** au robot (`tools/endurance.mjs`, `tools/descente.mjs`), puis **jouer** : `?table=<id>&libre`, et
   `?descente&libre&route=<id>,foire`.

## Les pièges

- **Un trou visé doit avaler la bille lancée fort** et la rendre à un batteur, jamais au milieu (`test/trous.test.js`).
- **Aucune poche où la bille s'endort.** Un filet la remplace après quelques secondes, mais il ne doit servir qu'en dernier recours.
- **Un mécanisme rangé n'existe pas** pour la bille ; quand elle est perdue, il se range.
- **Pas de `Math.random()` ni d'horloge réelle** dans le plan et les règles : tirer au sort à partir de `this.now`. Sans cela, la même
  partie ne se rejoue plus.
- **Ni Three.js, ni `document`** dans `plan.js` et `rules.js` ; pas de `document` dans `look.js` : tests et outils les chargent sous Node.
- **Changer la géométrie ou les lampes** oblige à relancer la cuisson : le jeu refuse une lumière qui ne correspond plus à la table.
