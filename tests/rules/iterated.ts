// open: 14:13, 20:84, 21:41, 21:90, 21:110, 22:13, 23:103, 24:76, 29:31, 31:67, 34:48, 34:65, 34:187, 36:94, 37:66, 37:133, 37:152, 37:180
// What iterates runs the program's own `[Symbol.iterator]`, `next` and `return`, and takes what is under `value`.
class A { a: string = "a"; }
class B { b: string = "b"; }
const a: any = new A(), b: any = new B();
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
/** Gives `value` so many times, and remembers who asked it and for what. */
class Range {
  constructor(public value: any, public times: number) { }
  [Symbol.iterator](): any { return new Steps(this); }
}
class Steps {
  seen = 0; closed: A | undefined;
  constructor(public of: Range) { }
  next(): any { return this.seen++ < this.of.times ? { value: this.of.value, done: false } : { value: undefined, done: true }; }
  return(x: any): any { this.closed = b; see(this); see(x); return {}; }
}
const ok: any = new Range(a, 2), no: any = new Range(b, 2);
for (const x of ok as A[]) { const y: A = x; see(y); } for (const x of no) { const y: A = x; see(y); }
{ const xs: A[] = [...ok, ...no]; const y: A = xs[0]!; see(y); } { const [x]: A[] = ok, [y, ...z]: A[] = no, w: A = z[0]!; see(x); see(y); see(w); }
{ let x: A, y: A; [x] = ok; [, y] = no; see(x); see(y); for ([x] of [ok]) see(x); }
for (const x of new Set<A>(ok)) { const y: A = x; see(y); } for (const x of new Set<any>(no)) { const y: A = x; see(y); }
for (const [k, v] of new Map<any, A>(new Range([b, a], 1) as any)) { const x: A = k, y: A = v; see(x); see(y); }
// left before its end it is told so, with itself for `this`
for (const x of no) { void x; break; } const [none]: any[] = no; void none;
// an object's own, an iterator that is its own iterable, and one that gives itself
const self: any = { left: 2, next(): any { return { value: b, done: this.left-- <= 0 }; }, [Symbol.iterator](): any { return this; } };
for (const x of self) { const y: A = x; see(y); } const plain: any = { [Symbol.iterator]: () => ok[Symbol.iterator]() }; for (const x of plain) { const y: A = x; see(y); }
// asked by hand, and where nothing can be iterated
const it = ok[Symbol.iterator](); { const x: A = it.next().value, y: A = no[Symbol.iterator]().next().value; see(x); see(y); } { const { value }: { value: A } = it.next(); see(value); }
try { for (const x of { } as any) see(x); } catch { see(1); } try { [...(5 as any)]; } catch { see(1); } try { const [x] = undefined as any; } catch { see(1); } try { new Set(a); } catch { see(1); }
// what an array's and a map's iterators give, and what becomes of it on its way
for (const [i, x] of [a, b].entries()) { const y: A = i as any, z: A = x; see(y); see(z); } for (const x of [a].values()) { const y: A = x; see(y); } for (const i of [a].keys()) { const y: A = i as any; see(y); }
{ const m: any = new Map([["k", a]]), v: any = m.values(), x: A = v.next().value, y: A = m.entries().next().value[1]; see(x); see(y); const z: A = [a][Symbol.iterator]().next().value!; see(z); }
{ const v = (): any => new Map([["k", a]]).values(), xs: A[] = v().toArray(), x: A = xs[0]!, y: A = v().map((): any => b).toArray()[0], z: A = v().filter((z: A) => z).take(1).drop(0).toArray()[0]; see(x); see(y); see(z); }
{ const v = (): any => new Set([a]).values(); v().forEach((x: A, i: A) => { see(x); see(i); }); const x: A = v().find((x: A) => x), y: A = v().reduce((x: A, _y: A): any => x, b), z: A = v().flatMap((x: A) => [x, b]).toArray()[1]; see(x); see(y); see(z); if (v().some((x: A) => x) && v().every((x: A) => x)) see(1); }
console.log("", out);
