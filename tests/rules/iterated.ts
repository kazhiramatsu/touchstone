// open: 14:13, 20:17, 20:17, 20:17, 20:84, 21:9, 21:41, 21:48, 21:74, 21:74, 21:75, 21:89, 21:89, 21:90, 21:93, 21:110, 21:117, 22:7, 22:13, 23:103, 24:12, 24:16, 24:76, 24:86, 26:46, 26:46, 29:31, 31:43, 31:67, 31:136, 31:138, 34:13, 34:48, 34:65, 34:187, 35:60, 35:83, 35:141, 36:54, 36:79, 36:86, 36:94, 36:137, 36:156, 37:66, 37:103, 37:133, 37:152, 37:180, 39:76, 39:77, 40:31, 43:7, 43:106, 43:139, 43:179, 43:185, 44:17, 44:17, 44:69, 44:69, 44:92, 44:92, 44:93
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
// what has elements and an iterator is asked for the iterator
{ const both: any = { 0: b, [Symbol.iterator]: () => [a].values() }; const [x]: A[] = both; see(x); }
{ const one = (): any => "x", [c1, c2]: any[] = one(), n: any = it.next().done, each: any = "forEach", r: any = [a].values()[each]((x: A) => x), l: any = [a].values().map((x: A) => x).return!(); see(c1); see(c2); see(n); see(r); see(l.done); }
// an iterator, and what its `next()` gives, are read by their types where those are classes
class It { x = "x"; next(): Got { return new Got(); } like(): Same { return new Same(); } } class Got { value = "v"; done = true; } class Same { next(): any { return new Same(); } value = a; done = true; }
const of: { it: It } = { it: new Same() as any }; class List { constructor(readonly which: () => It) { } [Symbol.iterator](): It { return this.which(); } } const list = new List(() => of.it), fine = new List(() => new It());
for (const x of list) see(x); for (const x of fine) see(x); see([...list].length); { const [x] = list; see(x); } { let x: any; [x] = fine; see(x); }
console.log("", out);
// in part: 21:89, 24:22
