// open: 6:11, 7:11, 11:32, 12:32, 13:32, 15:32, 17:33, 17:47, 17:54, 20:32, 21:7, 23:49
// `instanceof` with a class from outside and of what comes from there: what outside code has made with its own class, or with
// one that it has been given, and what an object says for itself by `[Symbol.hasInstance]`.
// @ts-ignore
import { Made, of, below, has } from "data:text/javascript,export class Made { constructor(x) { this.x = x; } }; export const of = (x) => Object.setPrototypeOf({ y: x }, Made.prototype); export const below = (C) => Object.create(C.prototype); export const has = { [Symbol.hasInstance]: (x) => { has.x = x; return true; } };";
class A { a = 1; }
class B { b = 2; }
class Kept { k = 3; }
class Given { g: any = new B(); }
const m: any = new Made(new B()), n: any = of(new B()), k: any = new B();
if (m instanceof Made) { const a: A = (m as any).x; console.log(a); }
if (n instanceof Made) { const a: A = (n as any).y; console.log(a); }
if (k instanceof Made) { const a: A = k as any; console.log(a); }
// what has gone nowhere nothing from outside is of; of the other, outside code may make one without its constructor
if (m instanceof Kept) { const a: Kept = m; console.log(a); }
const g: any = below(Given);
if (g instanceof Given) { const a: Given = g, b: B = g.g; console.log(a, b); }
class Mine { static [Symbol.hasInstance](x: any): boolean { last = x; return true; } }
let last: any = new A();
if (m instanceof Mine) { const a: A = m as any; console.log(a); }
const b: A = last;
console.log(b);
if ((k as any) instanceof (has as any)) { const a: A = has.x; console.log(a); }
console.log(new Kept().k);
