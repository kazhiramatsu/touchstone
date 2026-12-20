// open: 11:9, 11:51, 11:119, 11:127, 12:14, 12:25, 12:45, 12:90, 12:119, 12:162, 13:6, 13:44, 13:110, 14:3, 14:38, 14:50, 14:68, 16:12, 16:95, 16:166, 17:2, 17:26, 17:71, 19:12, 19:14, 19:27, 19:58, 20:28, 20:53, 20:79, 20:88, 20:98, 21:45, 23:17, 23:17, 23:44, 23:73, 23:93, 23:125, 24:115, 24:133, 26:5, 26:28, 26:60, 26:109, 26:153, 26:208, 29:9, 29:68, 29:104, 29:163, 29:170, 29:183, 30:7, 30:36, 30:47, 30:74, 30:85, 30:161, 30:195, 31:4, 31:53, 31:112, 33:154, 33:270
// What types say of the parts of a pattern and of what is iterated: the names, the object that is taken apart (as that of a
// member access), and the targets of an assignment.
class A { a: string = "a"; next: A | undefined; items: A[] = []; }
class B { b: string = "b"; next: any; items: any = [1]; }
class L { [Symbol.iterator](): any { return [1].values(); } }
class M { [Symbol.iterator](): any { return [new B()].values(); } }
const bad: any = new B(), list: any = new M();
bad.next = bad;
// the object, in a declaration and in an assignment, however deep
{ const { a }: A = bad; void a; } { const { next: { a } = new A() }: { next?: A } = { next: bad }; void a; } { const [{ a }, [{ items }]]: [A, A[]] = [bad, [bad]]; void [a, items]; }
let s: any; ({ a: s } = bad as A); ({ next: { a: s } } = { next: bad } as { next: A }); [{ a: s }] = [bad] as A[]; [, { a: s }] = [1, bad] as [number, A]; ({ k: { a: s } } = { k: bad } as Record<string, A>);
for ({ a: s } of [bad] as A[]) { } for ([, { items: [s] }] of new Map<string, A>([["k", bad]])) { } ({ next: { a: s } = new A() } = { next: bad } as { next?: A });
[[{ a: s }]] = [new Set<A>([bad])]; ({ a: s } = [bad as A][0]!); [[{ a: s }]] = [[bad]] as [A, ...A[]][];
const key: string = "k", own: { [Symbol.iterator](): { next(): { value: number; done: true } | { value: A; done?: false } } } = new Set([bad]) as any;
({ second: { a: s } } = { first: 1, second: bad } as { first: number; second: A }); ({ [key]: { a: s } } = { k: bad } as Record<string, A>); ({ ["second" as const]: { a: s } } = { first: 1, second: bad } as { first: number; second: A });
[{ a: s }] = own; [...[, { a: s }]] = [1, bad] as [number, A]; [, ...[{ a: s }]] = [1, bad] as [number, A]; [...[s]] = new L() as any as L;
// a parameter that is a pattern has been asked for what it is, and its names for what they are
function f({ next }: A, { next: n }: { next: A } = bad, [{ a }]: A[] = [bad]): void { void [next, n, a]; } f(bad); f(new A(), { next: bad }, [new A()]);
const g: (x: A) => void = ({ a }) => { void a; }; g(bad); const h = function (this: A, { items: [x] }: A): void { void x; }; [bad].forEach(h as any, bad);
try { throw bad; } catch ({ next }) { const x: A = next as any; void x; }
// what is iterated is asked for its `[Symbol.iterator]()` by its type
for (const x of list as L) void x; { const l: L = list; for (const x of l) void x; void [...l]; const [y]: any = l; void y; [s] = l; new Set(l); }
{ const l: L | undefined = new L(); for (const x of l) void x; const t: any = l[Symbol.iterator](); void t; const u: L = list; void u[Symbol.iterator]; void (u as any as Iterable<any>)[Symbol.iterator]; }
// the targets: variables, fields of classes, what a cast says
let v: A; [v] = [bad]; let w: A; ({ w } = { w: bad }); let x: A; ({ w: x = bad } = {} as any); class C<T> { f!: A; t!: T; } const c = new C<A>(); [c.f, c.t] = [bad, bad]; ({ c: c["f"] } = { c: new A() }); [(s as A)] = [bad]; [...s] = [bad];
console.log("", typeof v!, typeof w!, typeof x!, typeof s);
// where a value may have one type or another, each has a part there; and where nothing is, what stands in for it
for ([, { a: s }] of [["x", bad]] as (["x", A] | ["y", A])[]) { } [{ a: s }] = [bad] as [A] | [A, B]; [{ a: s }] = [bad] as [A] & { more: 1 }; const k = "next"; ({ [k]: { a: s } } = bad as A & { next: A });
({ 0: { a: s } } = [bad] as A[]); [{ a: s } = bad.next as A] = []; ({ z: { a: s } = bad as A } = {} as { z?: A }); (<T extends [number, A]>(t: T): void => { [, { a: s }] = t; })([1, bad]); [...[{ a: s }]] = [bad] as A[];
[, { a: s }] = [1, bad] as [number, ...A[]]; [, ...[{ a: s }]] = [1, bad] as [number, A] & { more: 1 }; ({ 10: { a: s } } = { 10: bad } as { [k: number]: A }); ({ x1: { a: s }, "1x": { a: s } } = { x1: bad, "1x": bad } as { [k: number]: A });
// (what is an `any` may be anything, whatever stands in for it; and an iterator need not say when it is done)
({ p: { a: s } = new A() } = { p: bad } as any); [{ a: s } = new A()] = { [Symbol.iterator]: (): any => [bad].values() } as { [Symbol.iterator]: any }; [{ a: s }] = { [Symbol.iterator]: (): any => [bad].values() } as { [Symbol.iterator](): { next(): { value: A } } }; [{ a: s }] = { [Symbol.iterator]: (): any => [bad].values() } as { [Symbol.iterator](): { next(): { value: A; done: false; more: true } } };
