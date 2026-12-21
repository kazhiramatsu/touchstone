// no rule: entry.ts:6:33, entry.ts:6:53, lib.ts:4:1
// `export default x` of a `var` that is declared again below the export: the second declaration changes x after the
// default has been taken.
import v, { x, A } from "./lib.ts";
function use(a: A): number { return a.a; }
if (x instanceof A) console.log(v instanceof A, use(v as A));
