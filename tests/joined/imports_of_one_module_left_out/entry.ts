// no rule: entry.ts:5:1
// TypeScript's translation leaves out an import of a module that a later one names again: the later one is kept.
import { box, A } from "./shared.ts";
import type { T } from "./b.ts";
import { unused } from "./a.ts";
import { runB } from "./b.ts";

function use(x: A) {
  console.log("in use:", x instanceof A, x);
}

let _t: T | undefined;
runB();
use(box.v as A);
