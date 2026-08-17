/**
 * Queue array-based, taille fixe — buffer circulaire.
 * enqueue/dequeue en O(1) réel : jamais de shift()/unshift() (voir
 * la réserve documentée sur le cours plateforme pour ce piège classique).
 */
class ArrayQueue {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0) {
      throw new RangeError('capacity must be a positive integer');
    }
    this._capacity = capacity;
    this._items = new Array(capacity);
    this._head = 0;
    this._size = 0;
  }

  enqueue(element) {
    if (this._size === this._capacity) {
      throw new RangeError('enqueue on full queue');
    }
    const tail = (this._head + this._size) % this._capacity;
    this._items[tail] = element;
    this._size++;
  }

  dequeue() {
    if (this.isEmpty()) throw new RangeError('dequeue on empty queue');
    const value = this._items[this._head];
    this._items[this._head] = undefined;
    this._head = (this._head + 1) % this._capacity;
    this._size--;
    return value;
  }

  peek() {
    if (this.isEmpty()) throw new RangeError('peek on empty queue');
    return this._items[this._head];
  }

  isEmpty() {
    return this._size === 0;
  }

  get size() {
    return this._size;
  }
}

module.exports = { ArrayQueue };
