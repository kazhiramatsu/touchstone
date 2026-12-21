// no rule: dep.ts:3:1, entry.ts:5:1
// A declaration that takes its value apart runs its defaults: a module that it stands in runs code where only types are
// taken from it.
import { box, A } from "./shared.ts";
import { type T } from "./dep.ts";
function use(x: A) { console.log(x.a); }
let _t: T | undefined;
use(box.v as A);
