const assert = require('assert');
const { ArrayQueue } = require('./arrayQueue');
const { LinkedListQueue } = require('./linkedListQueue');
const { MinHeapPriorityQueue } = require('./minHeapPriorityQueue');
const { OrderedArrayPriorityQueue } = require('./orderedArrayPriorityQueue');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ok - ${name}`);
}

// Générateur pseudo-aléatoire déterministe (Park-Miller LCG) : même séquence à
// chaque exécution, pour un test de validation croisée reproductible.
function makeRng(seed) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 48271) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

console.log('ArrayQueue (array-based, taille fixe)');
{
  test('enqueue/dequeue respecte FIFO', () => {
    const q = new ArrayQueue(3);
    q.enqueue('a');
    q.enqueue('b');
    q.enqueue('c');
    assert.strictEqual(q.dequeue(), 'a');
    assert.strictEqual(q.dequeue(), 'b');
    assert.strictEqual(q.dequeue(), 'c');
  });

  test('peek ne retire pas l\'élément', () => {
    const q = new ArrayQueue(2);
    q.enqueue(42);
    assert.strictEqual(q.peek(), 42);
    assert.strictEqual(q.size, 1);
  });

  test('isEmpty correct avant/après opérations', () => {
    const q = new ArrayQueue(1);
    assert.strictEqual(q.isEmpty(), true);
    q.enqueue(1);
    assert.strictEqual(q.isEmpty(), false);
    q.dequeue();
    assert.strictEqual(q.isEmpty(), true);
  });

  test('dequeue sur queue vide lève une erreur', () => {
    const q = new ArrayQueue(2);
    assert.throws(() => q.dequeue(), RangeError);
  });

  test('peek sur queue vide lève une erreur', () => {
    const q = new ArrayQueue(2);
    assert.throws(() => q.peek(), RangeError);
  });

  test('enqueue sur queue pleine (taille fixe) lève une erreur', () => {
    const q = new ArrayQueue(2);
    q.enqueue(1);
    q.enqueue(2);
    assert.throws(() => q.enqueue(3), RangeError);
  });

  test('buffer circulaire réutilise l\'espace libéré (pas juste un cas simple)', () => {
    // Discriminant : une fausse implémentation "shift() + push()" passerait aussi
    // ce test si elle n'avait pas de limite de capacité — ici on vérifie
    // spécifiquement que le wrap-around fonctionne après plusieurs cycles complets
    // sur une queue de taille fixe.
    const q = new ArrayQueue(3);
    q.enqueue(1);
    q.enqueue(2);
    assert.strictEqual(q.dequeue(), 1);
    q.enqueue(3); // wrap : head=1, tail revient à l'index 0
    q.enqueue(4); // queue pleine : [2,3,4] logiquement
    assert.throws(() => q.enqueue(5), RangeError);
    assert.strictEqual(q.dequeue(), 2);
    assert.strictEqual(q.dequeue(), 3);
    assert.strictEqual(q.dequeue(), 4);
    assert.strictEqual(q.isEmpty(), true);
  });
}

console.log('LinkedListQueue (liste chaînée, taille dynamique)');
{
  test('enqueue/dequeue respecte FIFO', () => {
    const q = new LinkedListQueue();
    q.enqueue('x');
    q.enqueue('y');
    assert.strictEqual(q.dequeue(), 'x');
    assert.strictEqual(q.dequeue(), 'y');
  });

  test('peek ne retire pas l\'élément', () => {
    const q = new LinkedListQueue();
    q.enqueue(7);
    assert.strictEqual(q.peek(), 7);
    assert.strictEqual(q.size, 1);
  });

  test('dequeue sur queue vide lève une erreur', () => {
    const q = new LinkedListQueue();
    assert.throws(() => q.dequeue(), RangeError);
  });

  test('peek sur queue vide lève une erreur', () => {
    const q = new LinkedListQueue();
    assert.throws(() => q.peek(), RangeError);
  });

  test('taille dynamique : aucune limite contrairement à ArrayQueue', () => {
    // Discriminant : ArrayQueue(N) lèverait une erreur après N enqueue ; ici on
    // vérifie explicitement qu'on peut dépasser n'importe quelle capacité fixe.
    const q = new LinkedListQueue();
    for (let i = 0; i < 5000; i++) q.enqueue(i);
    assert.strictEqual(q.size, 5000);
    for (let i = 0; i < 5000; i++) assert.strictEqual(q.dequeue(), i);
    assert.strictEqual(q.isEmpty(), true);
  });

  test('_tail est remis à null quand la queue redevient vide', () => {
    // Discriminant : un bug classique de liste chaînée est d'oublier de nettoyer
    // _tail après le dernier dequeue, ce qui casse le prochain enqueue.
    const q = new LinkedListQueue();
    q.enqueue('only');
    q.dequeue();
    assert.strictEqual(q._tail, null);
    q.enqueue('after-empty');
    assert.strictEqual(q.peek(), 'after-empty');
  });
}

console.log('MinHeapPriorityQueue');
{
  test('extractMin retourne toujours la priorité la plus petite', () => {
    const pq = new MinHeapPriorityQueue();
    [{ value: 'c', priority: 5 }, { value: 'a', priority: 1 }, { value: 'b', priority: 3 }]
      .forEach((e) => pq.insert(e));
    assert.strictEqual(pq.extractMin().value, 'a');
    assert.strictEqual(pq.extractMin().value, 'b');
    assert.strictEqual(pq.extractMin().value, 'c');
  });

  test('peekMin ne retire pas l\'élément', () => {
    const pq = new MinHeapPriorityQueue();
    pq.insert({ value: 'a', priority: 1 });
    assert.strictEqual(pq.peekMin().value, 'a');
    assert.strictEqual(pq.size, 1);
  });

  test('extractMin sur priority queue vide lève une erreur', () => {
    const pq = new MinHeapPriorityQueue();
    assert.throws(() => pq.extractMin(), RangeError);
  });

  test('peekMin sur priority queue vide lève une erreur', () => {
    const pq = new MinHeapPriorityQueue();
    assert.throws(() => pq.peekMin(), RangeError);
  });

  test('insert rejette un élément sans priority numérique', () => {
    const pq = new MinHeapPriorityQueue();
    assert.throws(() => pq.insert({ value: 'a' }), TypeError);
  });
}

console.log('OrderedArrayPriorityQueue');
{
  test('extractMin retourne toujours la priorité la plus petite', () => {
    const pq = new OrderedArrayPriorityQueue();
    [{ value: 'c', priority: 5 }, { value: 'a', priority: 1 }, { value: 'b', priority: 3 }]
      .forEach((e) => pq.insert(e));
    assert.strictEqual(pq.extractMin().value, 'a');
    assert.strictEqual(pq.extractMin().value, 'b');
    assert.strictEqual(pq.extractMin().value, 'c');
  });

  test('le tableau interne reste réellement trié après chaque insert', () => {
    // Discriminant : un insert qui se contente d'un push() sans jamais trier
    // passerait le test précédent (par chance sur cet ordre d'insertion) mais
    // pas celui-ci, qui vérifie l'invariant "tableau trié" lui-même.
    const pq = new OrderedArrayPriorityQueue();
    [8, 3, 9, 1, 5, 2, 7, 4, 6].forEach((priority) => pq.insert({ value: priority, priority }));
    for (let i = 1; i < pq._items.length; i++) {
      assert.ok(pq._items[i - 1].priority >= pq._items[i].priority,
        'le tableau doit rester trié par priorité décroissante');
    }
  });

  test('extractMin/peekMin sur queue vide lèvent une erreur', () => {
    const pq = new OrderedArrayPriorityQueue();
    assert.throws(() => pq.extractMin(), RangeError);
    assert.throws(() => pq.peekMin(), RangeError);
  });

  test('insert rejette un élément sans priority numérique', () => {
    const pq = new OrderedArrayPriorityQueue();
    assert.throws(() => pq.insert({ value: 'a' }), TypeError);
  });
}

console.log('Validation croisée MinHeap vs OrderedArray');
{
  test('les deux implémentations extraient exactement le même ordre sur 200 priorités aléatoires distinctes', () => {
    const rng = makeRng(20260817);
    const seen = new Set();
    const elements = [];
    while (elements.length < 200) {
      const priority = Math.floor(rng() * 1_000_000);
      if (seen.has(priority)) continue; // priorités distinctes pour éviter toute ambiguïté d'ordre sur les ex-aequo
      seen.add(priority);
      elements.push({ value: `v${priority}`, priority });
    }

    const heapPq = new MinHeapPriorityQueue();
    const arrayPq = new OrderedArrayPriorityQueue();
    elements.forEach((e) => {
      heapPq.insert({ ...e });
      arrayPq.insert({ ...e });
    });

    const expected = [...elements].sort((a, b) => a.priority - b.priority).map((e) => e.priority);
    const fromHeap = [];
    const fromArray = [];
    while (!heapPq.isEmpty()) fromHeap.push(heapPq.extractMin().priority);
    while (!arrayPq.isEmpty()) fromArray.push(arrayPq.extractMin().priority);

    assert.deepStrictEqual(fromHeap, expected);
    assert.deepStrictEqual(fromArray, expected);
  });
}

console.log(`\n${passed}/${passed} tests passent`);
