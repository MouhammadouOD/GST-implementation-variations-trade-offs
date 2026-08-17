/**
 * Priority Queue basée sur un tableau trié.
 * Élément attendu : { value, priority } — priorité la plus PETITE = sortie en premier.
 * Tableau maintenu trié par ordre DÉCROISSANT de priorité (le minimum est en fin de
 * tableau) exprès : extractMin/peekMin utilisent la fin du tableau (pop, O(1) réel),
 * jamais le début — un extractMin par .shift() serait O(n) (ré-indexation), le même
 * piège que celui documenté sur le cours plateforme pour la Queue standard.
 * insert reste O(n) : recherche de la position par dichotomie (O(log n)) puis
 * splice pour décaler les éléments (O(n)) — c'est le vrai compromis de cette
 * structure face au min-heap, pas un bug à corriger.
 */
class OrderedArrayPriorityQueue {
  constructor() {
    this._items = [];
  }

  insert(element) {
    if (element == null || typeof element.priority !== 'number') {
      throw new TypeError('element must be { value, priority: number }');
    }
    let low = 0;
    let high = this._items.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (this._items[mid].priority > element.priority) low = mid + 1;
      else high = mid;
    }
    this._items.splice(low, 0, element);
  }

  extractMin() {
    if (this.isEmpty()) throw new RangeError('extractMin on empty priority queue');
    return this._items.pop();
  }

  peekMin() {
    if (this.isEmpty()) throw new RangeError('peekMin on empty priority queue');
    return this._items[this._items.length - 1];
  }

  isEmpty() {
    return this._items.length === 0;
  }

  get size() {
    return this._items.length;
  }
}

module.exports = { OrderedArrayPriorityQueue };
