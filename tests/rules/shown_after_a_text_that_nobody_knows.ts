// open: 3:39, 3:75, 3:104
// After a text that may be a `%o` what stands on the prototype of an object is asked for how many it has.
class M extends Map<string, number> { override get size(): number { const n: string = 1 as any; return n.length; } }
class D { d = 1; }
(D.prototype as any).m = new M(); console.log(String("%o"), new D());
export {};
