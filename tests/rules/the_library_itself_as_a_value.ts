// open: 6:11, 7:11, 11:56, 12:66, 13:29, 14:14, 14:16, 15:83, 15:90
// `Object`, `Reflect` and `Proxy` stand for themselves where they are only compared or handed on; any other function of the library's
// that nobody has written out does what any code may do with what it is given.
import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
class A { a = 1; }
class B { b = 2; }
const of = (x: any): string => (x instanceof A ? "A" : x instanceof B ? "B" : typeof x);
const plain = (x: any): boolean => typeof x === "object" && x !== null && (x.constructor === Object || x.constructor === undefined);
console.log(plain({}), plain(new A()), plain(Object.create(null)), new A() instanceof Object, (() => 1) instanceof Function);
const all: any[] = [Object, Reflect, Proxy, Function], a0: A = all[0]; console.log(all.length, typeof a0);
const same: any = isDeepStrictEqual, x: any = { kept: new B() }, y: A = same(x, x); console.log(y);
const read: any = readFile, none: A = await read("there is no such file").catch((e: any) => e.code); console.log(none);
class Told { m(b: B): void { console.log(of(b)); } }
same(new Told(), 1); const back: any = process.release; if (back instanceof Told) back.m(new A() as any);
