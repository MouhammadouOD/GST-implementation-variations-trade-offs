/**
 * Priority Queue basée sur un min-heap (tableau).
 * Élément attendu : { value, priority } — priorité la plus PETITE = sortie en premier.
 * insert et extractMin en O(log n).
 */
class MinHeapPriorityQueue {
  constructor() {
    this._heap = [];
  }

  insert(element) {
    if (element == null || typeof element.priority !== 'number') {
      throw new TypeError('element must be { value, priority: number }');
    }
    this._heap.push(element);
    this._bubbleUp(this._heap.length - 1);
  }

  extractMin() {
    if (this.isEmpty()) throw new RangeError('extractMin on empty priority queue');
    const min = this._heap[0];
    const last = this._heap.pop();
    if (this._heap.length > 0) {
      this._heap[0] = last;
      this._bubbleDown(0);
    }
    return min;
  }

  peekMin() {
    if (this.isEmpty()) throw new RangeError('peekMin on empty priority queue');
    return this._heap[0];
  }

  isEmpty() {
    return this._heap.length === 0;
  }

  get size() {
    return this._heap.length;
  }

  _bubbleUp(index) {
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this._heap[parent].priority <= this._heap[index].priority) break;
      [this._heap[parent], this._heap[index]] = [this._heap[index], this._heap[parent]];
      index = parent;
    }
  }

  _bubbleDown(index) {
    const n = this._heap.length;
    for (;;) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;
      if (left < n && this._heap[left].priority < this._heap[smallest].priority) smallest = left;
      if (right < n && this._heap[right].priority < this._heap[smallest].priority) smallest = right;
      if (smallest === index) break;
      [this._heap[smallest], this._heap[index]] = [this._heap[index], this._heap[smallest]];
      index = smallest;
    }
  }
}

module.exports = { MinHeapPriorityQueue };
