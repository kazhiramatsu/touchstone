// open: 5:1, 10:74, 10:86, 11:93, 11:105, 12:89, 12:101, 13:59, 13:71, 14:62, 14:74, 15:96, 15:108, 17:124, 18:126, 19:129, 20:129, 21:143
// `instanceof` asks for the prototype of the class on the whole way up, and what the program has made a prototype stands on that way with all that it finds itself.
class A { a = 1; }
class B extends A { b = 1; }
class C { c = 1; }
class D { d = 1; }
Object.setPrototypeOf(D.prototype, B.prototype);
const Made: any = function () {};
Made.prototype = Object.create(B.prototype);
{ const x: unknown = Object.create(new B()); if (x instanceof A) { const n: string = x.a as any; console.log(n); } }
{ const x: unknown = Object.create(Object.create(B.prototype)); if (x instanceof A) { const n: string = x.a as any; console.log(n); } }
{ const x: unknown = { __proto__: Object.create(new B()) }; if (x instanceof A) { const n: string = x.a as any; console.log(n); } }
{ const x: unknown = new D(); if (x instanceof A) { const n: string = x.a as any; console.log(n); } }
{ const x: unknown = new Made(); if (x instanceof B) { const n: string = x.b as any; console.log(n); } }
{ const x: unknown = Object.setPrototypeOf({ z: 1 }, A.prototype); if (x instanceof A) { const n: string = x.a as any; console.log(n); } }
// (and here no class of the name stands on the way)
{ const x: unknown = Object.create({}); if (x instanceof A) { const n: string = x.a as any; console.log(n); } else { const n: number = x as any; console.log(typeof n); } }
{ const x: unknown = Object.create(null); if (x instanceof A) { const n: string = x.a as any; console.log(n); } else { const n: number = x as any; console.log(typeof n); } }
{ const x: unknown = Object.create(new C()); if (x instanceof A) { const n: string = x.a as any; console.log(n); } else { const n: number = x as any; console.log(typeof n); } }
{ const x: unknown = Object.create(new A()); if (x instanceof B) { const n: string = x.b as any; console.log(n); } else { const n: number = x as any; console.log(typeof n); } }
{ const x: unknown = Object.setPrototypeOf(new C(), null); if (x instanceof A) { const n: string = x.a as any; console.log(n); } else { const n: number = x as any; console.log(typeof n); } }
export {};
