// open: 9:43, 10:61, 11:52, 12:58
// After a text that nobody knows here, which may be a `%o`, what stands on the prototypes of an object is shown too, and what is there runs.
class A { a = 1; }
class H { p: A | undefined = new A(); }
class M extends Map<string, number> { override get size(): number { h.p = undefined; return 1; } }
class C { c = 1; }
const h = new H(), n: any = 1, f: any = String("%o"), log = (x: unknown): void => { process.stdout.write(typeof x); };
(C.prototype as any).m = new M();
if (h.p) { console.log(f, new C()); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { console.log("%o", new C()); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { console.log(f, C); const x: A = h.p; log(x); }
h.p = new A(); if (h.p) { console.log(n, new M()); const x: A = h.p; log(x); }
export {};
