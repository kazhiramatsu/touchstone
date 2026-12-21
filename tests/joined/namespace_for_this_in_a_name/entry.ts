// no rule: entry.ts:4:1, entry.ts:5:25
// `ns.f()` calls f with the namespace of the module for `this`, which a computed name of a class in f reads: that runs
// where the class is made, with the `this` of f.
import * as dep from "./dep.ts";
console.log(Object.keys(dep.f()));
