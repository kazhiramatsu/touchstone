// no rule: entry.ts:5:33, entry.ts:5:53, lib.ts:4:1
// `export default x` is what x is at that time: of a `var` that a declaration further down gives something else, that has no rule.
import v, { x, A } from "./lib.ts";
function use(a: A): number { return a.a; }
if (x instanceof A) console.log(v instanceof A, use(v as A));
