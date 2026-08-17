# Implementation Variations and Trade-offs

GoMyCode checkpoint — *Data Structures: Implementation Variations and Trade-offs*.

Deux structures, deux implémentations chacune, pour comparer leurs compromis en pratique : une **Queue** (array-based à taille fixe vs liste chaînée à taille dynamique) et une **Priority Queue** (min-heap vs tableau ordonné).

## Project structure

| File | Role |
|---|---|
| `arrayQueue.js` | Queue sur tableau à taille fixe — buffer circulaire, O(1) réel |
| `linkedListQueue.js` | Queue sur liste chaînée simple — taille dynamique, O(1) réel |
| `minHeapPriorityQueue.js` | Priority Queue sur min-heap — insert/extractMin O(log n) |
| `orderedArrayPriorityQueue.js` | Priority Queue sur tableau trié — insert O(n), extractMin O(1) |
| `tests.js` | 23 tests : comportement, cas limites, invariants internes, validation croisée |

## How to run

```bash
npm test
# ou directement :
node tests.js
```

## Résultats

```
23/23 tests passent
```

Exécution réelle vérifiée le 17/08/2026.

## Choix d'implémentation — pourquoi pas `shift()`/`unshift()`

Le cours plateforme (*Advanced Data Structures*) propose des Queue/Priority Queue avec `Array.prototype.shift()` pour dépiler, en annonçant O(1) — c'est faux : `shift()` doit ré-indexer tout le tableau restant, donc O(n). Les quatre implémentations de ce checkpoint évitent ce piège dès la conception :
- `ArrayQueue` : buffer circulaire à deux pointeurs (`_head` + `_size` modulo `_capacity`), jamais de décalage.
- `LinkedListQueue` : pointeurs `_head`/`_tail`, retrait en O(1) par nature.
- `OrderedArrayPriorityQueue` : tableau trié par ordre **décroissant** de priorité (le minimum est en fin de tableau), donc `extractMin`/`peekMin` utilisent `.pop()`/dernier index — O(1) réel, jamais `.shift()`.

## Comparaison

**Queue — array-based vs liste chaînée.**
La version array-based est plus rapide en pratique (accès contigu, pas d'allocation d'objet par élément) mais plafonnée par une capacité fixée à la construction — `enqueue` sur une queue pleine lève une erreur. La liste chaînée n'a aucune limite de taille (testé jusqu'à 5000 éléments) au prix d'une allocation par nœud et d'un accès moins cache-friendly. Choisir array-based quand la taille max est connue à l'avance (buffer réseau, ring buffer de logs) ; liste chaînée quand le volume est imprévisible.

**Priority Queue — min-heap vs tableau ordonné.**
Le min-heap offre `insert` et `extractMin` tous deux en O(log n) — le bon choix par défaut dès que le volume grandit (ordonnancement de tâches, Dijkstra). Le tableau ordonné a un `extractMin`/`peekMin` en O(1) (l'élément prioritaire est toujours à l'extrémité) mais un `insert` en O(n) à cause du décalage nécessaire pour garder le tableau trié — intéressant seulement si les insertions sont rares et les extractions fréquentes.

## Recommandation

Pour un usage général avec insertions et extractions fréquentes, préférer **liste chaînée** (Queue) et **min-heap** (Priority Queue) : ni l'une ni l'autre n'a de limite artificielle, et leurs complexités restent stables (O(1) et O(log n)) quel que soit le volume. Les deux implémentations "à taille fixe" ou "tableau trié" restent pertinentes dans des contextes contraints où leur profil de coût inverse (extraction ultra-rapide, insertion rare) correspond exactement au besoin.

## Validation croisée

`tests.js` fait tourner un même jeu de 200 priorités aléatoires distinctes (générées par un LCG Park-Miller déterministe, seed fixe) à travers `MinHeapPriorityQueue` et `OrderedArrayPriorityQueue`, et vérifie qu'elles ressortent dans le même ordre — la preuve que les deux implémentations sont bien équivalentes fonctionnellement, seule leur complexité diffère.
