// no rule: entry.ts:5:5, lib.ts:3:1
// `export default x` of a `var` that is declared below the export, which is not there yet: the default is undefined.
import v, { x, A } from "./lib.ts";
function use(a: A): number { return a.a; }
if (v === undefined) console.log(use(x as A));
