// open: 9:49, 10:33, 10:43, 11:71, 12:61, 13:13
// A class that comes from outside has a `prototype` among its names, and that has a `constructor`.
// @ts-ignore
import { Theirs } from "data:text/javascript,export class Theirs { };";
class A { a = 1; }
class B { b = 2; }
class Of { of: any = new B(); }
class Hidden { h = 3; }
const of: any = new Of(), hidden: any = Hidden, seen: string[] = [];
const see = (x: any): void => { seen.push(typeof x === "function" ? x.name : typeof x); };
for (const k of Object.getOwnPropertyNames(Theirs.prototype)) { const v: B = of[k]; see(v); }
for (const k of Object.getOwnPropertyNames(Theirs)) { const v: B = hidden[k]; see(v); }
console.log(seen.join(" "));
