// open: 10:9, 15:11
// Getter named `"undefined"` accessed via `o[k]` where `k` can be `undefined` must invalidate narrowing.
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };

function badUndefGetter(): void {
  const b = new Box();
  const obj: Record<string, number> = {};
  Object.defineProperty(obj, "undefined", { get(): number { b.item = undefined; return 1; } });
  const k: number | undefined = Math.random() < 0 ? 0 : undefined;
  if (b.item !== undefined) {
    void (obj as any)[k as any];
    const x: T = b.item;
    record(x);
  }
}

badUndefGetter();
console.log(sink.length);
