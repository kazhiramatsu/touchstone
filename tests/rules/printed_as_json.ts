// open: 13:125, 15:7, 15:19, 15:43, 15:55, 15:67, 15:79, 15:91, 15:103, 15:115
// `%j`, a format that nobody knows and `JSON.stringify` ask an object for its `toJSON`, and all that is in it or that this
// gives; they run the accessors on the way, and the function that is given with the value.
class A { a: string = "a"; }
class B { b: string = "b"; }
const b: any = new B(), o: any = { c: new A(), d: new A(), e: new A(), f: new A(), g: new A(), h: new A(), i: new A(), j: new A(), k: new A(), l: new A(), m: new A(), n: new A() };
const format = "%" + "j", told = { toJSON(): any { o.l = b; return 1; } };
console.log("%j", { toJSON(): any { o.c = b; return "c"; } });
console.log(format, { toJSON(): any { o.d = b; return "d"; } });
console.log("a text", { toJSON(): any { o.e = b; return "e"; } }); console.log(1, { toJSON(): any { o.e = b; return "e"; } });      // no format: nothing of it runs
class F { toJSON(): any { o.f = b; return { in: [{ get x(): any { o.g = b; return { toJSON(): any { o.h = b; return 1; } }; } }] }; } }
const text: any = JSON.stringify({ of: [new F()] });
JSON.stringify([1, { y: b }], function (this: any, k: string, v: any): any { if (k === "y") o.i = v; if (k === "0") { const x: A = this; void x; } return k === "1" ? { z: o.j, get w(): any { o.j = b; return 1; } } : v; });
JSON.stringify({ a: 1, k: told }, ["a"]); const t: any = new Date(0); t.toISOString = (): any => { o.m = b; return b; }; JSON.stringify(t);
const c: A = o.c, d: A = o.d, e: A = o.e, f: A = o.f, g: A = o.g, h: A = o.h, i: A = o.i, j: A = o.j, l: A = o.l, m: A = o.m, n: A = o.n;
console.log("", text, c instanceof B, d instanceof B, e instanceof B, f instanceof B, g instanceof B, h instanceof B, i instanceof B, j instanceof B, l instanceof B, m instanceof B, n instanceof B);
