// open: 10:9, 13:10, 14:11
// Numbered element getter defined via `Object.defineProperty` must invalidate narrowing on `arr.join`.
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };

function badNumberedGetter(): void {
  const b = new Box();
  const arr: number[] = [];
  Object.defineProperty(arr, 0, { enumerable: true, get(): number { b.item = undefined; return 1; } });
  if (b.item !== undefined) {
    void arr.join(",");
    const x: T = b.item;
    record(x);
  }
}

badNumberedGetter();
console.log(sink.length);
