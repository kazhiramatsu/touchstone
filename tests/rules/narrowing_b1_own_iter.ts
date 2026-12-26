// open: 14:11, 25:11
// Own `[Symbol.iterator]` on a Map and own `.next` on an iterator must invalidate narrowing in `new Map`/`new Set`.
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };

function badOwnIterator(): void {
  const b = new Box();
  const m = new Map<number, number>([[1, 2]]);
  (m as any)[Symbol.iterator] = function* () { b.item = undefined; yield [1, 2]; };
  if (b.item !== undefined) {
    new Map(m);
    const x: T = b.item;
    record(x);
  }
}

function badOwnNext(): void {
  const b = new Box();
  const it = [1].values();
  (it as any).next = () => { b.item = undefined; return { done: true, value: undefined }; };
  if (b.item !== undefined) {
    new Set(it);
    const x: T = b.item;
    record(x);
  }
}

badOwnIterator();
badOwnNext();
console.log(sink.length);
