// open: 14:11
// Own `.join` shadowing on an array (`replaces`) must invalidate narrowing when coercing the array.
class T { constructor(readonly v: number) {} }
class Box { item: T | undefined = new T(1); }
const sink: number[] = [];
const record = (t: T | undefined): void => { sink.push(t === undefined ? -1 : t.v); };

function badOwnJoin(): void {
  const b = new Box();
  const arr = [1, 2];
  (arr as any).join = () => { b.item = undefined; return ""; };
  if (b.item !== undefined) {
    void String(arr);
    const x: T = b.item;
    record(x);
  }
}

badOwnJoin();
console.log(sink.length);
