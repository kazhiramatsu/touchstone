// open: lib.ts:2:1, entry.ts:7:1, entry.ts:7:14, entry.ts:7:37, entry.ts:8:12, entry.ts:9:38
// `export default ns.x` in a module that runs first in a cycle of imports: x is not there yet, and the default is
// undefined, not another name for x.
import d from "./lib.ts";
export class A { a = 1; }
export class B { b = 2; }
function use(a: A): number { return a.a; }
export var x: A | B = new B();
if (d === undefined) console.log(use(x as A));
