// open: 11:9, 11:51, 11:119, 11:127, 12:14, 12:25, 12:45, 12:90, 12:119, 12:162, 13:6, 13:44, 13:110, 14:3, 14:38, 14:50, 14:68, 16:12, 16:14, 16:27, 16:58, 17:28, 17:53, 17:79, 17:88, 17:98, 18:45, 20:17, 20:17, 20:44, 20:73, 20:93, 20:125, 21:115, 21:133, 23:5, 23:28, 23:60, 23:109, 23:153, 23:208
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
