// open: 13:9, 13:21, 13:33, 13:45, 13:57, 13:69, 17:77, 18:99, 18:166, 20:38, 22:42, 22:54, 22:66, 22:78, 137:5, 145:5
// Accessors that the library reads of what it is given: `done` of what a `next()` gives, `size` of a Map, `href` of what is
// printed, as it might be a URL, and `name`, `stack` and `message` of what is thrown, as nobody may catch it.
class A { a: string = "a"; }
class B { b: string = "b"; }
const b: any = new B(), o: any = { a: new A(), c: new A(), d: new A(), e: new A(), f: new A(), g: new A(), h: new A(), i: new A(), n: new A(), s: new A(), m: new A(), l: new A() };
let out = "";
const see = (x: any): void => { out += x instanceof A ? "a" : x instanceof B ? "b" : "."; };
const ends = (f: () => any): any => ({ [Symbol.iterator]: (): any => ({ next: (): any => ({ value: 1, get done(): any { f(); return true; } }) }) });
for (const x of ends(() => { o.a = b; })) void x;
const [x0]: any = ends(() => { o.c = b; }); void x0; void [...ends(() => { o.d = b; })]; Math.max(...ends(() => { o.e = b; })); new Set(ends(() => { o.f = b; }));
{ const it: any = [1].values(); it.next = (): any => ({ value: 1, get done(): any { o.g = b; return true; } }); void it.toArray(); }
{ const a: A = o.a, c: A = o.c, d: A = o.d, e: A = o.e, f: A = o.f, g: A = o.g; see(a); see(c); see(d); see(e); see(f); see(g); }
// the size of a Map is an accessor of its class: `super.size` is it, an instance has none of its own, and nothing is stored
class M extends Map<string, number> { get size(): any { return super.size; } }
class S extends Set<number> { count(): any { return super.size; } both(): any { return "size" in this && !Object.keys(this).includes("size"); } }
{ const n: any = new M([["k", 1]]).size; if (typeof n === "number") { const x: A = ([new A(), b] as any)[n]; see(x); } }
{ const s = new S([7]), n: any = s.count(), y: any = s.both(); if (typeof n === "number") { const x: A = ([new A(), b] as any)[n]; see(x); } if (y === true) { const x: A = b; see(x); } }
class Link { get href(): any { o.h = b; return ""; } } class Other { get href(): any { o.i = b; return ""; } }
console.log("", new Link()); { const x: A = o.h, y: A = o.i; see(x); see(y); } const never: any = new Other(); void never;
class E { get name(): any { o.n = b; return "ReferenceError"; } get stack(): any { o.s = b; return ""; } get message(): any { o.m = b; return "require is not defined"; } set message(v: any) { o.l = b; } }
try { throw new E(); } catch { } { const n: A = o.n, s: A = o.s, m: A = o.m, l: A = o.l; void n; void s; void m; void l; }
console.log("", out);
