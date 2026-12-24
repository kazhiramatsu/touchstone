// open: 6:12, 6:32, 6:52, 10:1, 10:53, 10:74, 10:82, 11:41, 13:7, 13:25, 13:44, 13:58, 14:13
// Code that nobody has read says `new` to a class whose constructor returns something, and gets that.
// @ts-ignore
import { anew, asked, below } from "data:text/javascript,export const anew = (C) => new C(); export const below = (C) => new (class extends C { more = 1; })(); export const asked = (C) => new C().ask(7);";
class A { a = 1; }
class N1 { n = 1; } class N2 { n = 2; } class N3 { n = 3; }
class P1 { constructor() { return new N1() as any; } }
class P2 { constructor() { return new N2() as any; } }
class P3 { constructor(o: any) { return o; } }
class C3 extends P3 { #x: any = new N3(); static of(o: C3): any { return o.#x; } constructor() { super({ }); } }
class P4 { constructor() { return { ask(q: A): any { return q; } } as any; } }
asked(P4);
const x1: A = anew(P1), x2: A = below(P2), x3: A = C3.of(anew(C3));
console.log([x1, x2, x3].map((x: any) => x.constructor.name).join(" "));
