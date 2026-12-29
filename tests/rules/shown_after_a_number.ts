// After what is no text nothing is shown that stands on the prototype of an object: nobody asks for how many that has.
const n: any = 1;
class M extends Map<string, number> { override get size(): number { const n: string = 1 as any; return n.length; } }
class D { d = 1; }
(D.prototype as any).m = new M(); console.log(n, new D());
export {};
