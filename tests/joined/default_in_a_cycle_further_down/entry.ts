// no rule: entry.ts:8:5, lib.ts:7:1
// `export default x` in a cycle, of an x that the importing module declares: lib.ts runs first, and the default is
// undefined there.
export var x: A | B = new B();
import d from "./lib.ts";
import { A, B } from "./c.ts";
function use(a: A): number { return a.a; }
if (d === undefined) console.log(use(x as A));
