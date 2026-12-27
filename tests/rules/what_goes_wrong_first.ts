// open: 9:87, 9:87, 9:88, 11:15, 11:44, 11:65, 11:83, 11:84, 11:112, 11:132, 13:15, 13:56, 13:89, 13:110, 13:111, 13:153, 13:167, 21:16, 21:46, 24:15, 24:110, 24:111, 24:138, 24:157, 32:14, 33:51, 33:100, 33:104, 34:42, 36:13, 36:19, 36:55, 36:106, 36:147, 36:153, 36:177, 36:183, 36:217, 36:247, 36:253, 38:15, 38:51, 38:77, 38:115, 38:132, 38:146, 38:163, 39:5, 39:93, 39:128, 39:134, 39:140, 40:14, 40:36, 40:36, 40:57, 40:71, 40:89, 41:35, 41:86, 41:92, 41:98, 41:107, 41:119
// in part: 14:14, 14:55, 14:109, 16:14, 18:87
// first: 9:87, 9:87, 9:88, 11:15, 11:84, 13:15, 13:110, 13:111, 13:153, 13:167, 21:16, 21:46, 24:111, 28:14, 32:14, 34:42, 36:13, 36:55, 36:106, 36:147, 36:177, 36:217, 36:247, 38:15, 38:51, 38:77, 38:115, 38:132, 38:146, 38:163, 39:5, 39:128, 40:14, 40:57, 40:89, 41:86, 41:107, 41:119
// What is plainly none of what its type allows goes no further under --first: one wrong value is one open goal there, and not one at each place behind it.
interface Route { path: string; run: (n: number) => string }
class Node1 { kids: Node1[] = []; constructor(readonly name: string) { } }
class Leaf extends Node1 { size = 1; }
const text = (n: any): any => JSON.parse(JSON.stringify({ n })).n;
const tries = <T>(f: () => T): T | string => { try { return f(); } catch (e) { return (e as Error).constructor.name; } };
// What the types allow goes on, each in its way: an instance of the class below, what has the names, a primitive that has them, a name that is a symbol, one that may be missing.
const name = (n: Node1): string => { const m: Node1 = n; return m.name; }, size = (l: Leaf): number => { const m: Leaf = l; return m.size; };
console.log(name(new Node1("a")), name(new Leaf("b")), size(new Leaf("c")));
const long = (x: string | number[]): number => { const y: string | number[] = x; return y.length; }, sized = (x: { length: number }): number => { const y = x; return y.length; };
const sum = (xs: Iterable<number>): number => { const ys: Iterable<number> = xs; let n = 0; for (const x of ys) n += x; return n; }, may = (o: { a?: number }): number => { const p: { a?: number } = o; return p.a ?? 0; };
const chars = (x: { length: number }): number => { const y: { length: number } = x; return y.length; };
class Ones { *[Symbol.iterator](): Iterator<number> { yield 1; } }
interface Each { [Symbol.iterator](): Iterator<number> }
const count = (xs: Each): number => { const ys: Each = xs; let n = 0; for (const x of ys) n += x; return n; }; console.log(chars("abc"), count(new Ones()));
console.log(long("ab"), long([1]), sized("abc"), sized([1, 2]), sized({ length: 4 }), sized(tries), sum([1, 2]), sum(new Set([3])), may({}), may({ a: 1 }));
// (undefined and null go on, and so does what `any` holds)
const maybe = (x: string): string => { const y: string = x; return y === undefined ? "nothing" : y === null ? "null" : typeof y; }, all = (x: any): string => { const y: any = x; return typeof y; };
console.log(maybe("s"), maybe(undefined as any), maybe([][0]!), maybe(null as any), all(tries), all(1));
// (a class of a function's own is another in each of its calls, and outside of it nobody can ask for one)
const local = (n: number, x?: any): number => { class Own { constructor(readonly n: number) { } } const it = (o: Own): number => { const p: Own = o; return p.n; }; return it(x ?? new Own(n)); };
const making = (n: number) => { class Own { constructor(readonly n: number) { } } return new Own(n); }, own: ReturnType<typeof making> = making(3), own2: ReturnType<typeof making> = own;
console.log(local(1), local(2), own2.n);
// (a function for a dictionary is one as long as nothing stands in it, and no dictionary was meant)
const bag = (d: Record<string, number>): number => { const e: Record<string, number> = d; return Object.keys(e).length; };
console.log(bag({ a: 1 }), bag(sum as any));
// Then what is wrong. A function that every object has, for a list of routes:
const table: Record<string, Route[]> = { get: [{ path: "/", run: (n) => `${n}` }] };
const find = (method: string): Route[] | undefined => table[method];
const first = (method: string): string => { const rs = find(method); if (!rs) return "none"; const r = rs[0]; return r ? r.path : "empty"; };
console.log(first("get"), first("post"), tries(() => first(["to", "String"].join(""))));
// (another class, no instance, another primitive, an object without the name)
console.log(tries(() => size(new Node1("d") as any)), tries(() => name({ name: "e", kids: [] } as any)), tries(() => long({ length: 3 } as any)), tries(() => sized(5 as any)), tries(() => sized({ size: 5 } as any)), tries(() => maybe(7 as any)), tries(() => local(1, { n: "1" })));
// (what is handed over at the end, what a function assigns to a variable of another, and `this`)
const rest = (...xs: number[]): number => { const ys: number[] = xs; return ys.length; }; console.log(rest(1, 2), tries(() => rest("1" as any)), tries(() => rest(...(text(["1"]) as any))));
let last: string = ""; const keep = (x: any): void => { last = x; }; keep("a"); console.log(last.length); keep(6); console.log(tries(() => last.length));
class Held { list: number[] = [1]; at(): number { const l: number[] = this.list; return l.length; } }
const h = new Held(); console.log(h.at()); h.list = text({ length: 9 }); console.log(tries(() => h.at()), tries(() => Held.prototype.at.call({ list: [1, 2] } as any)));
