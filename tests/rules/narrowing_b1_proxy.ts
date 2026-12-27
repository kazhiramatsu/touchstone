// open: 10:9, 10:23, 10:39, 13:11, 20:9, 20:23, 20:34, 23:11, 30:9, 33:11, 40:9, 40:23, 40:61, 41:9, 43:5, 44:11, 51:9, 51:27, 51:61, 52:9, 55:11, 62:9, 64:11, 64:23, 66:11, 73:9, 73:26, 73:46, 76:11
// Proxy traps in `JSON.stringify` and `new Set`, and getter properties in `JSON.stringify`, must invalidate narrowing.
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };

function badProxyJson(): void {
  const b = new Box();
  const p = new Proxy({ a: 1 }, { get(t, k) { b.item = undefined; return (t as any)[k]; } });
  if (b.item !== undefined) {
    JSON.stringify(p);
    const x: T = b.item;
    record(x);
  }
}

function badProxySet(): void {
  const b = new Box();
  const p = new Proxy([1], { get(t, k) { b.item = undefined; return (t as any)[k]; } });
  if (b.item !== undefined) {
    new Set(p);
    const x: T = b.item;
    record(x);
  }
}

function badJsonGetter(): void {
  const b = new Box();
  const obj = { get a(): number { b.item = undefined; return 1; } };
  if (b.item !== undefined) {
    JSON.stringify(obj);
    const x: T = b.item;
    record(x);
  }
}

function badProxyJoin(): void {
  const b = new Box();
  const p = new Proxy({ toString() { return "x"; } }, { get(t, k) { b.item = undefined; return (t as any)[k]; } });
  const arr = [p];
  if (b.item !== undefined) {
    arr.join(",");
    const x: T = b.item;
    record(x);
  }
}

function badProxyMapEntry(): void {
  const b = new Box();
  const entry = new Proxy([1, 2] as [number, number], { get(t, k) { b.item = undefined; return (t as any)[k]; } });
  const arr: [number, number][] = [entry];
  if (b.item !== undefined) {
    new Map(arr);
    const x: T = b.item;
    record(x);
  }
}

function badObjectValuesGetter(): void {
  const b = new Box();
  const obj = { get a(): number { b.item = undefined; return 1; } };
  if (b.item !== undefined) {
    const copy = { ...obj };
    void copy;
    const x: T = b.item;
    record(x);
  }
}

function badProxyErrorCause(): void {
  const b = new Box();
  const opts = new Proxy({ cause: 1 }, { get(t, k) { b.item = undefined; return (t as any)[k]; } });
  if (b.item !== undefined) {
    new Error("msg", opts);
    const x: T = b.item;
    record(x);
  }
}

badProxyJson();
badProxySet();
badJsonGetter();
badProxyJoin();
badProxyMapEntry();
badObjectValuesGetter();
badProxyErrorCause();
console.log(sink.length);
