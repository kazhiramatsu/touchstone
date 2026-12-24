// open: 6:11, 10:7
// `instanceof` hands on what it asks about to whatever function stands under the library's symbol, be it from outside.
// @ts-ignore
import { kept } from "data:text/javascript,const got = []; export const kept = (x) => { got.push(x); return got[0]; };";
class A { a = 1; }
class B { b = 2; }
class K { }
Object.defineProperty(K, Symbol.hasInstance, { value: kept });
void ((new B() as any) instanceof K);
const x: A = kept(1);
