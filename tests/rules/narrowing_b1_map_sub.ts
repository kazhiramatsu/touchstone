// open: 15:11, 27:11, 34:9, 37:11, 53:11
// Subclasses of Map/Set overriding set/add and `new Error` options `{ get cause() }` must invalidate narrowing.
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };

function badMapSub(): void {
  const b = new Box();
  class SubMap extends Map<number, number> {
    override set(k: number, v: number): this { b.item = undefined; return super.set(k, v); }
  }
  if (b.item !== undefined) {
    new SubMap([[1, 2]]);
    const x: T = b.item;
    record(x);
  }
}

function badSetSub(): void {
  const b = new Box();
  class SubSet extends Set<number> {
    override add(v: number): this { b.item = undefined; return super.add(v); }
  }
  if (b.item !== undefined) {
    new SubSet([1]);
    const x: T = b.item;
    record(x);
  }
}

function badErrorCauseGetter(): void {
  const b = new Box();
  const opts = { get cause(): number { b.item = undefined; return 1; } };
  if (b.item !== undefined) {
    new Error("msg", opts);
    const x: T = b.item;
    record(x);
  }
}

function badMapOfSubMapIter(): void {
  const b = new Box();
  class SubIterMap extends Map<number, number> {
    override [Symbol.iterator](): MapIterator<[number, number]> {
      b.item = undefined;
      return super[Symbol.iterator]();
    }
  }
  const sub = new SubIterMap([[1, 2]]);
  if (b.item !== undefined) {
    new Map(sub);
    const x: T = b.item;
    record(x);
  }
}

badMapSub();
badSetSub();
badErrorCauseGetter();
badMapOfSubMapIter();
console.log(sink.length);
