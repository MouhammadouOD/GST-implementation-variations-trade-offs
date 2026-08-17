/**
 * Queue liste chaînée simple, taille dynamique.
 * enqueue/dequeue en O(1) réel (pointeurs tête/queue), pas de limite de capacité.
 */
class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class LinkedListQueue {
  constructor() {
    this._head = null;
    this._tail = null;
    this._size = 0;
  }

  enqueue(element) {
    const node = new Node(element);
    if (this._tail) {
      this._tail.next = node;
    } else {
      this._head = node;
    }
    this._tail = node;
    this._size++;
  }

  dequeue() {
    if (this.isEmpty()) throw new RangeError('dequeue on empty queue');
    const node = this._head;
    this._head = node.next;
    if (!this._head) this._tail = null;
    this._size--;
    return node.value;
  }

  peek() {
    if (this.isEmpty()) throw new RangeError('peek on empty queue');
    return this._head.value;
  }

  isEmpty() {
    return this._size === 0;
  }

  get size() {
    return this._size;
  }
}

module.exports = { LinkedListQueue };
