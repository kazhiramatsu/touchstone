// open: 9:7, 11:7
// Where the type of an element does not tell that there may be none (without `noUncheckedIndexedAccess`), `?.` still reads nothing of it.
class A { n = 1; g?: () => number; self: A | null = null; f(): number { return this.n; } }
const xs: A[] = [new A()], k = Number("5"), m: Record<string, A> = { a: new A() }, fs: (() => number)[] = [], ps: Promise<number>[] = [];
console.log(xs[k]?.f(), xs[k]?.n, m["b"]?.f(), xs[k]?.["f"](), xs[k]?.g?.(), (xs[k])?.n, fs[k]?.());
console.log(xs[k]?.f().toFixed(1), xs[k]?.self?.self?.n, xs[k]?.["n"]);
ps[k]?.then((v) => v);
// (null is nothing too, whatever the type says of it)
const none: A = null as any, at: A = xs[0]!; console.log(none?.n, at.n);
// (but what is read behind that is read)
const y: number = xs[k]?.n; console.log(y);
export {};
