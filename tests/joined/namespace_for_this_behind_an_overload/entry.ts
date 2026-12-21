// no rule: entry.ts:3:1, entry.ts:4:13
// The `this` parameter that only the body of an overloaded function declares is asked as well: `ns.f()` gives it the namespace.
import * as dep from "./dep.ts";
console.log(dep.f());
