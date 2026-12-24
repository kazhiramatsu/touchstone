// open: 7:12, 7:32, 7:52, 8:14, 9:7, 9:37, 9:55, 10:13, 13:7, 13:25
// What code from outside makes with what it is given: an iterator, and instances of a class, of a function that makes objects, and
// of what `bind` has made of the two.
// @ts-ignore
import { iterated, anew } from "data:text/javascript,export const iterated = (o) => [...o][0], anew = (C) => new C();";
class A { a = 1; }
class N1 { n = 1; } class N2 { n = 2; } class N3 { n = 3; }
class Each { *[Symbol.iterator](): any { yield new N1(); } }
const x1: A = iterated(new Each()), x2: A = anew(N2), x3: A = anew((N3 as any).bind(null));
console.log([x1, x2, x3].map((x: any) => x.constructor.name).join(" "));
function F1(this: any): void { this.of = "F1"; }
function F2(this: any): void { this.of = "F2"; }
const x4: A = anew(F1), x5: A = anew(F2.bind(null));
console.log((x4 as any).of, (x5 as any).of);
