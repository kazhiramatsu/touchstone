// no rule: entry.ts:3:1, entry.ts:4:20
// A function that looks at its `this` is given the module at the end of the path.
import * as api from "./all.ts";
console.log(typeof api.asked.who());
