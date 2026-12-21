// no rule: entry.ts:9:5, lib.ts:2:1
// `export default x` in a module that runs first, of an `x` that the module importing it declares: in a cycle that is not
// there yet, which has no rule.
import d from "./lib.ts";
export class A { a = 1; }
export class B { b = 2; }
function use(a: A): number { return a.a; }
export var x: A | B = new B();
if (d === undefined) console.log(use(x as A));
