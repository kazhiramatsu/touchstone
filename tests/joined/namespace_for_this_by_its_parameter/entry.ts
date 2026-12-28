// no rule: entry.ts:3:1, entry.ts:4:13, entry.ts:5:14
// `ns.f()` calls f with the namespace of the module for `this`, which f asks for by a `this` parameter.
import * as dep from "./dep.ts";
console.log(dep.f());
console.log((dep.g<number>)(1));
