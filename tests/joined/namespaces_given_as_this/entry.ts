// no rule: entry.ts:3:1, entry.ts:4:1
// A function that a signature gives a `this` is asked for it: called through a namespace, it is given the namespace.
import * as dep from "./dep.ts";
dep.f();
