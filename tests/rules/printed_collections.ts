// open: 16:7, 17:7, 18:7, 19:7, 20:7, 21:7, 137:5, 145:5, 145:5, 145:5, 145:5, 145:5
// What Node prints it shows with all that is in it, and it asks a `Map` or a `Set` in it for its size and its elements: that
// runs what a class that extends them has there, or what has been stored on it. What is never printed runs nothing.
class A { a: string = "a"; }
class B { b: string = "b"; }
const o: any = { i: new A(), j: new A(), k: new A(), l: new A(), m: new A(), n: new A(), p: new A() }, b: any = new B();
class I extends Set<number> { [Symbol.iterator](): any { o.i = b; return [1].values(); } }
class J extends Map<number, number> { [Symbol.iterator](): any { return { next(): any { o.j = b; return { value: [1, 2], done: true }; } }; } }
class K extends Set<number> { [Symbol.iterator](): any { o.k = b; return [1].values(); } }
class M extends Set<number> { size: any = { valueOf(): any { o.m = b; return 1; } }; }
class N extends Set<number> { [Symbol.iterator](): any { o.n = b; return [1].values(); } }
class P extends Set<number> { [Symbol.iterator](): any { o.p = b; return [1].values(); } }
const own: any = new Map([[1, 2]]); own[Symbol.iterator] = (): any => { o.l = b; return [[1, 2]].values(); };
console.log("", new I([1])); console.log({ in: [new J([[1, 2]])] }); console.log("%s", new K([1])); console.log("", own, new M([1]));
try { throw new N([1]); } catch { } const never: any = new P([1]);
const i: A = o.i; void i;
const j: A = o.j; void j;
const k: A = o.k; void k;
const l: A = o.l; void l;
const m: A = o.m; void m;
const n: A = o.n; void n;
const p: A = o.p; void p; void never;
console.log("", Object.keys(o).length);
